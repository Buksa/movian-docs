/**
 * Content Provider Plugin for Movian
 * 
 * Demonstrates a media content provider example using:
 * - HTTP requests, caching, pagination, search, and media metadata
 * - Settings callbacks and content transformation
 * 
 * This example uses an API placeholder URL.
 */

var startTime = Date.now();

// Import required Movian modules
var page = require('movian/page');
var service = require('movian/service');
var http = require('movian/http');
var settings = require('movian/settings');

// Plugin configuration
var PLUGIN_PREFIX = 'content-provider';
var API_BASE_URL = 'https://api.example.com'; // Replace with an API that returns the shapes used below

/*
 * Placeholder API contract for this example:
 * GET /posts returns [{ id, title, body, userId }, ...].
 * GET /posts/<id> returns one post in the same shape.
 * GET /users/<id> returns { name: "..." }.
 * GET /albums returns [{ id, title }, ...].
 * GET /albums/<id> returns one album.
 * GET /albums/<id>/photos returns [{ title, thumbnailUrl }, ...].
 * GET /comments returns [{ id, name, body }, ...].
 * Lists should contain enough records for the configured page size.
 * Field names and response types must match the transforms below.
 * The example.com host is a placeholder and must be replaced.
 */

// Plugin metadata - Best Practice: Always log plugin initialization
var plugin = JSON.parse(Plugin.manifest);
console.log(plugin.id + ' ' + plugin.version + ' initialized');

// Create main service entry - Best Practice: Use descriptive service names
service.create(plugin.title, PLUGIN_PREFIX + ":start", "video", true, Plugin.path + "logo.png");


// Plugin settings
settings.globalSettings(Plugin.id, plugin.title, Plugin.path + "logo.png", plugin.synopsis);

settings.createDivider("API Configuration");

/*
 * createString, createBool, and createInt invoke their callbacks with the
 * stored or default value during creation. Routes therefore read config
 * values after plugin initialization; later setting changes update them.
 */
var config = {};
settings.createString("apiKey", "API Key", "", function(value) {
    config.apiKey = value;
    console.log("API Key updated");
});

settings.createBool("enableCache", "Enable Caching", true, function(value) {
    config.enableCache = value;
    console.log("Caching " + (value ? "enabled" : "disabled"));
});

settings.createInt("itemsPerPage", "Items Per Page", 20, 5, 100, 5, "", function(value) {
    config.itemsPerPage = value;
    console.log("Items per page: " + value);
});

// Utility functions - Best Practice: Centralize common functionality
var utils = {
    /**
     * Format duration in seconds to human readable string
     * Best Practice: Handle edge cases and provide fallbacks
     */
    formatDuration: function(seconds) {
        if (!seconds || isNaN(seconds)) return '';
        var hours = Math.floor(seconds / 3600);
        var minutes = Math.floor((seconds % 3600) / 60);
        var secs = seconds % 60;
        
        if (hours > 0) {
            return hours + 'h ' + minutes + 'm';
        }
        return minutes + 'm ' + secs + 's';
    },
    
    /**
     * Format file size in bytes to human readable string
     * Pattern from real plugins: Handle different size units
     */
    formatSize: function(bytes) {
        if (!bytes || isNaN(bytes)) return '';
        var units = ['B', 'KB', 'MB', 'GB', 'TB'];
        var size = bytes;
        var unitIndex = 0;

        while (size >= 1024 && unitIndex < units.length - 1) {
            size /= 1024;
            unitIndex++;
        }

        return size.toFixed(1) + ' ' + units[unitIndex];
    },
    
    /**
     * Pad number with leading zero - Common utility in media plugins
     */
    padZero: function(n) {
        return (n < 10 ? '0' : '') + n;
    },
    
    /**
     * Build URL with query parameters
     * Best Practice: Proper URL encoding and parameter handling
     */
    buildUrl: function(endpoint, params) {
        var url = API_BASE_URL + endpoint;
        if (params) {
            var queryString = [];
            for (var key in params) {
                if (params.hasOwnProperty(key) && params[key] !== null && params[key] !== undefined) {
                    queryString.push(encodeURIComponent(key) + '=' + encodeURIComponent(params[key]));
                }
            }
            if (queryString.length > 0) {
                url += '?' + queryString.join('&');
            }
        }
        return url;
    },
    
    /**
     * Convert a value to display text and limit its length.
     * This does not escape HTML because Movian displays plain item text.
     */
    sanitizeText: function(text) {
        if (!text) return '';
        return String(text).substring(0, 500);
    },
    
    /**
     * Extend object properties - Common pattern for configuration merging
     */
    extend: function(target, source) {
        for (var key in source) {
            if (source.hasOwnProperty(key)) {
                target[key] = source[key];
            }
        }
        return target;
    },
    
    /**
     * Debounce function calls - Useful for search and API rate limiting
     */
    debounce: function(func, wait) {
        var timeout;
        return function() {
            var context = this;
            var args = arguments;
            clearTimeout(timeout);
            timeout = setTimeout(function() {
                func.apply(context, args);
            }, wait);
        };
    }
};

// Cache entries live only in this plugin instance.
// Expired entries are removed on lookup and by the periodic cleanup timer.
// The configured toggle controls use; lifetime and entry count are constants.
var cache = {};
var CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
var MAX_CACHE_ENTRIES = 100; // Prevent memory leaks

function getCachedData(key) {
    if (!config.enableCache) return null;
    
    var cached = cache[key];
    if (cached && (Date.now() - cached.timestamp) < CACHE_DURATION) {
        // Update access time for LRU eviction
        cached.lastAccess = Date.now();
        return cached.data;
    }
    
    // Clean expired entry
    if (cached) {
        delete cache[key];
    }
    return null;
}

function setCachedData(key, data) {
    if (!config.enableCache) return;
    
    // Implement cache size limit with LRU eviction
    var cacheKeys = Object.keys(cache);
    if (cacheKeys.length >= MAX_CACHE_ENTRIES) {
        // Find oldest entry by last access time
        var oldestKey = cacheKeys.reduce(function(oldest, current) {
            var oldestTime = cache[oldest] ? cache[oldest].lastAccess : 0;
            var currentTime = cache[current] ? cache[current].lastAccess : 0;
            return currentTime < oldestTime ? current : oldest;
        });
        delete cache[oldestKey];
    }
    
    var now = Date.now();
    cache[key] = {
        data: data,
        timestamp: now,
        lastAccess: now
    };
}

// Cache cleanup function - Best Practice: Prevent memory leaks
function cleanExpiredCache() {
    var now = Date.now();
    for (var key in cache) {
        if ((now - cache[key].timestamp) > CACHE_DURATION) {
            delete cache[key];
        }
    }
}

// Run cache cleanup every 10 minutes
setInterval(cleanExpiredCache, 10 * 60 * 1000);

// HTTP request helper with bounded retry handling.
// http.request runs synchronously here; no timeout option is set.
function makeRequest(url, options) {
    var maxRetries = 3;
    var requestOptions = {
        noFail: true,
        compression: true,
        headers: { 'Accept': 'application/json' }
    };

    if (config.apiKey && config.apiKey.trim()) {
        requestOptions.headers['Authorization'] = 'Bearer ' + config.apiKey.trim();
    }
    if (options) {
        var headers = utils.extend(requestOptions.headers, options.headers || {});
        utils.extend(requestOptions, options);
        requestOptions.headers = headers;
    }

    for (var attempt = 1; ; attempt++) {
        var response = null;
        var failure = null;
        try {
            response = http.request(url, requestOptions);
        } catch (e) {
            failure = e;
        }

        // noFail exposes HTTP status codes; retry 5xx and transport failures.
        if (response && response.statuscode < 500) break;
        if (attempt >= maxRetries) {
            throw failure || new Error("HTTP error: " + response.statuscode);
        }
        Core.sleep(attempt); // delay is measured in seconds
    }

    if (response.statuscode >= 400) {
        throw new Error("HTTP error: " + response.statuscode);
    }

    var responseText = response.toString();
    if (!responseText || responseText.trim() === '') {
        throw new Error("Empty response from server");
    }
    return JSON.parse(responseText);
}

// Error handling wrapper - Best Practice: Consistent error handling across routes
/*
 * Route catch blocks pass request and parsing errors here. The request helper
 * throws HTTP status text after receiving a response with noFail enabled.
 * Only authentication and rate-limit statuses have dedicated messages.
 * Every handled error clears the page's loading state.
 */
function handlePageError(page, error, context) {
    console.error("Error in " + (context || "unknown context") + ": " + error.message);
    
    // Provide user-friendly error messages
    var userMessage = "An error occurred";
    if (error.message.indexOf('HTTP error: 401') !== -1) {
        userMessage = "Authentication failed. Please check your API key in settings.";
    } else if (error.message.indexOf('HTTP error: 429') !== -1) {
        userMessage = "Too many requests. Please wait a moment and try again.";
    } else if (error.message.indexOf('JSON') !== -1) {
        userMessage = "Server returned invalid data. Please try again later.";
    }
    
    page.error(userMessage);
    page.loading = false;
}

// Content transformation functions - Best Practice: Robust data validation and transformation
function transformToMovie(post) {
    // The API supplies only an id, title, body, and userId. Other fields below
    // are deterministic demo values rather than fetched movie metadata.
    // Validate required fields
    if (!post || !post.id || !post.title) {
        throw new Error("Invalid movie data: missing required fields");
    }
    
    return {
        id: post.id,
        title: utils.sanitizeText(post.title),
        description: utils.sanitizeText(post.body || 'No description available'),
        year: 2020 + (post.id % 5), // Fake years for demo
        rating: Math.max(1.0, Math.min(10.0, (7.0 + (post.id % 30) / 10))).toFixed(1),
        genre: ["Action", "Drama", "Comedy", "Thriller", "Sci-Fi"][post.id % 5],
        poster: "https://via.placeholder.com/300x450/0066cc/ffffff?text=Movie+" + post.id,
        backdrop: "https://via.placeholder.com/1280x720/003366/ffffff?text=Backdrop+" + post.id,
        duration: 90 + (post.id % 60), // Fake duration in minutes
        // Additional metadata for richer content
        director: "Director " + (post.userId || 1),
        cast: ["Actor A", "Actor B", "Actor C"],
        country: ["USA", "UK", "Canada", "France", "Germany"][post.id % 5],
        language: ["English", "French", "German", "Spanish", "Italian"][post.id % 5]
    };
}

/*
 * Album records provide only an id and title. Season counts, ratings, years,
 * status, network, genre, poster, and backdrop below are generated demo values.
 * This transformation does not query a separate TV metadata service.
 */
function transformToTVShow(album) {
    if (!album || !album.id || !album.title) {
        throw new Error("Invalid TV show data: missing required fields");
    }
    
    return {
        id: album.id,
        title: utils.sanitizeText(album.title),
        description: "A compelling TV series with multiple seasons and episodes.",
        seasons: 1 + (album.id % 5),
        episodes: 10 + (album.id % 15),
        year: 2015 + (album.id % 8),
        rating: Math.max(1.0, Math.min(10.0, (6.5 + (album.id % 35) / 10))).toFixed(1),
        poster: "https://via.placeholder.com/300x450/cc6600/ffffff?text=TV+" + album.id,
        backdrop: "https://via.placeholder.com/1280x720/663300/ffffff?text=TVBackdrop+" + album.id,
        status: ["Ongoing", "Completed", "Cancelled"][album.id % 3],
        network: ["HBO", "Netflix", "Amazon Prime", "BBC", "Showtime"][album.id % 5],
        genre: ["Drama", "Comedy", "Action", "Mystery", "Sci-Fi"][album.id % 5]
    };
}

// Content validation function - Best Practice: Validate data before display
function validateContent(content, type) {
    var requiredFields = type === 'movie' ? 
        ['id', 'title', 'year', 'rating'] : 
        ['id', 'title', 'seasons', 'episodes'];
    
    for (var i = 0; i < requiredFields.length; i++) {
        var field = requiredFields[i];
        if (!content[field] && content[field] !== 0) {
            console.warn("Missing required field '" + field + "' in " + type + " content");
            return false;
        }
    }
    
    return true;
}

// Main page route
new page.Route(PLUGIN_PREFIX + ':start', function(page) {
    page.type = "directory";
    page.metadata.title = "Content Provider";
    page.metadata.icon = Plugin.path + "logo.png";
    
    try {
        // Add navigation categories
        page.appendItem(PLUGIN_PREFIX + ":movies", "directory", {
            title: "Movies",
            description: "Browse movie content",
            icon: "dataroot://res/svg/Movie.svg"
        });
        
        page.appendItem(PLUGIN_PREFIX + ":tv", "directory", {
            title: "TV Shows", 
            description: "Browse TV show content",
            icon: "dataroot://res/svg/Display.svg"
        });
        
        page.appendItem(PLUGIN_PREFIX + ":popular", "directory", {
            title: "Popular Content",
            description: "Most popular items",
            icon: "dataroot://res/svg/Star.svg"
        });
        
        page.appendItem(PLUGIN_PREFIX + ":search", "directory", {
            title: "Search",
            description: "Search for content",
            icon: "dataroot://res/svg/Search.svg"
        });
        
        page.appendItem(PLUGIN_PREFIX + ":trending", "directory", {
            title: "Trending Now",
            description: "Currently trending content",
            icon: "dataroot://res/svg/Star.svg"
        });
        
        page.loading = false;
    } catch (error) {
        page.error("Failed to load main page: " + error.message);
    }
});

// Movies page route - Demonstrates comprehensive content loading patterns
new page.Route(PLUGIN_PREFIX + ':movies', function(page) {
    page.type = "directory";
    page.metadata.title = "Movies";
    page.metadata.icon = "dataroot://res/svg/Movie.svg";
    page.loading = true;
    
    try {
        // Check cache first - Best Practice: Always check cache before API calls
        var cacheKey = "movies_list_" + (config.itemsPerPage || 20);
        var cachedData = getCachedData(cacheKey);
        
        var movies;
        if (cachedData) {
            console.log("Using cached movie data (" + cachedData.length + " items)");
            movies = cachedData;
        } else {
            // Fetch from API with proper error handling
            console.log("Fetching movies from API");
            var posts = makeRequest(API_BASE_URL + '/posts');
            
            if (!posts || !Array.isArray(posts)) {
                throw new Error("Invalid response: expected array of posts");
            }
            
            // Transform and validate data - Best Practice: Always validate external data
            movies = posts.slice(0, config.itemsPerPage || 20)
                .map(function(post) {
                    try {
                        return transformToMovie(post);
                    } catch (transformError) {
                        console.warn("Failed to transform post " + post.id + ": " + transformError.message);
                        return null;
                    }
                })
                .filter(function(movie) {
                    return movie && validateContent(movie, 'movie');
                });
            
            if (movies.length === 0) {
                throw new Error("No valid movies found in response");
            }
            
            setCachedData(cacheKey, movies);
            console.log("Processed " + movies.length + " movies from API");
        }
        
        // Add category separator
        page.appendPassiveItem("separator", null, {
            title: "Movies (" + movies.length + " items)"
        });
        
        // Add movies to page with rich metadata
        movies.forEach(function(movie) {
            page.appendItem(PLUGIN_PREFIX + ":movie:" + movie.id, "video", {
                title: movie.title,
                description: movie.description.length > 100 ? 
                    movie.description.substring(0, 100) + "..." : 
                    movie.description,
                icon: movie.poster,
                year: movie.year,
                rating: parseFloat(movie.rating) * 10, // Movian uses 0-100 scale
                genre: movie.genre,
                duration: movie.duration * 60,
                // Additional metadata for richer display
                director: movie.director,
                country: movie.country,
                language: movie.language
            });
        });
        
        // Add "Load More" option if there might be more content
        if (movies.length >= (config.itemsPerPage || 20)) {
            page.appendItem(PLUGIN_PREFIX + ":movies:page:2", "directory", {
                title: "Load More Movies...",
                description: "View additional movies",
                icon: "dataroot://res/svg/Add.svg"
            });
        }
        
        page.loading = false;
        
    } catch (error) {
        handlePageError(page, error, "movies page");
    }
});

// Load later movie pages through a route; the first page links here when full.
// The route slices the same /posts array using the current page-size setting.
new page.Route(PLUGIN_PREFIX + ':movies:page:(\\d+)', function(page, num) {
    var size = config.itemsPerPage || 20;
    var n = parseInt(num, 10);
    page.type = "directory";
    page.metadata.title = "Movies, page " + n;
    page.loading = true;
    try {
        var posts = makeRequest(API_BASE_URL + '/posts');
        posts.slice((n - 1) * size, n * size).forEach(function(post) {
            var movie = transformToMovie(post);
            page.appendItem(PLUGIN_PREFIX + ":movie:" + movie.id, "video", {
                title: movie.title,
                icon: movie.poster,
                duration: movie.duration * 60
            });
        });
        if (posts.length > n * size) {
            page.appendItem(PLUGIN_PREFIX + ":movies:page:" + (n + 1), "directory", {
                title: "Load More Movies..."
            });
        }
        page.loading = false;
    } catch (error) {
        handlePageError(page, error, "movies page " + n);
    }
});

// TV Shows page route
new page.Route(PLUGIN_PREFIX + ':tv', function(page) {
    page.type = "directory";
    page.metadata.title = "TV Shows";
    
    try {
        var cacheKey = "tv_shows";
        var cachedData = getCachedData(cacheKey);
        
        var shows;
        if (cachedData) {
            shows = cachedData;
        } else {
            // Fetch albums as TV shows (demo)
            var albums = makeRequest(API_BASE_URL + '/albums');
            
            shows = albums.slice(0, config.itemsPerPage || 20).map(function(album) {
                return transformToTVShow(album);
            });
            
            setCachedData(cacheKey, shows);
        }
        
        shows.forEach(function(show) {
            page.appendItem(PLUGIN_PREFIX + ":show:" + show.id, "directory", {
                title: show.title,
                description: "Seasons: " + show.seasons + " | Episodes: " + show.episodes + " | Year: " + show.year,
                icon: show.poster,
                year: show.year,
                rating: parseFloat(show.rating) * 10
            });
        });
        
        page.loading = false;
    } catch (error) {
        page.error("Failed to load TV shows: " + error.message);
    }
});

// Individual movie page
new page.Route(PLUGIN_PREFIX + ':movie:(\\d+)', function(page, movieId) {
    page.type = "directory";
    
    try {
        var cacheKey = "movie_" + movieId;
        var cachedData = getCachedData(cacheKey);
        
        var movie;
        if (cachedData) {
            movie = cachedData;
        } else {
            // Fetch movie details
            var post = makeRequest(API_BASE_URL + '/posts/' + movieId);
            var user = makeRequest(API_BASE_URL + '/users/' + post.userId);
            
            var baseMovie = transformToMovie(post);
            movie = {
                id: baseMovie.id,
                title: baseMovie.title,
                description: baseMovie.description,
                director: user.name,
                year: baseMovie.year,
                rating: baseMovie.rating,
                genre: baseMovie.genre,
                poster: baseMovie.poster,
                duration: baseMovie.duration,
                // Fake video URLs for demo
                videoUrl: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
            };
            
            setCachedData(cacheKey, movie);
        }
        
        page.metadata.title = movie.title;
        page.metadata.icon = movie.poster;
        
        // Add play option
        page.appendItem(movie.videoUrl, "video", {
            title: "▶ Play Movie",
            description: "Watch " + movie.title,
            icon: movie.poster,
            year: movie.year,
            rating: parseFloat(movie.rating) * 10,
            genre: movie.genre
        });
        
        // Add movie information as visible passive labels.
        page.appendPassiveItem("separator", null, {
            title: "Movie Information"
        });
        page.appendPassiveItem("label", null, {
            title: "Director: " + movie.director
        });
        page.appendPassiveItem("label", null, {
            title: "Year: " + movie.year + " | Rating: " + movie.rating +
                   "/10 | Genre: " + movie.genre + " | Duration: " +
                   utils.formatDuration(movie.duration * 60)
        });
        page.appendPassiveItem("label", null, {
            title: "Synopsis: " + movie.description
        });
        
        page.loading = false;
    } catch (error) {
        page.error("Failed to load movie details: " + error.message);
    }
});

// Fetch the album and its photo records to build a list of sample episodes.
// Episode rows use one shared demo video URL; photos supply display titles.
// Episode links point directly to that URL, so no episode-specific route exists.
// The photos endpoint contributes labels and thumbnails, not media streams.
// TV Show details page
new page.Route(PLUGIN_PREFIX + ':show:(\\d+)', function(page, showId) {
    page.type = "directory";
    page.metadata.title = "TV Show Details";
    
    try {
        // Fetch show details and episodes
        var album = makeRequest(API_BASE_URL + '/albums/' + showId);
        var photos = makeRequest(API_BASE_URL + '/albums/' + showId + '/photos');
        
        page.metadata.title = album.title;
        
        // Add show information
        page.appendPassiveItem("separator", null, {
            title: "Episodes"
        });
        
        // Use photos as episodes
        photos.slice(0, 12).forEach(function(photo, index) {
            var episodeNum = index + 1;
            page.appendItem("http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", "video", {
                title: "Episode " + episodeNum + ": " + photo.title,
                description: "Season 1, Episode " + episodeNum,
                icon: photo.thumbnailUrl,
                episode: episodeNum,
                season: 1
            });
        });
        
        page.loading = false;
    } catch (error) {
        page.error("Failed to load show details: " + error.message);
    }
});

// Popular content with async loading
new page.Route(PLUGIN_PREFIX + ':popular', function(page) {
    page.type = "directory";
    page.metadata.title = "Popular Content";
    
    var offset = 0;
    var itemsPerPage = config.itemsPerPage || 20;
    
    function loadMoreContent() {
        setTimeout(function() {
            try {
                if (offset >= 100) {
                    page.haveMore(false);
                    return;
                }
                
                // Fetch more content
                var startId = offset + 1;
                var endId = Math.min(offset + itemsPerPage, 100);
                
                for (var i = startId; i <= endId; i++) {
                    var isMovie = i % 2 === 0;
                    var itemType = isMovie ? "video" : "directory";
                    var route = isMovie ? PLUGIN_PREFIX + ":movie:" + i : PLUGIN_PREFIX + ":show:" + i;
                    
                    page.appendItem(route, itemType, {
                        title: (isMovie ? "Popular Movie " : "Popular Show ") + i,
                        description: "Trending content item #" + i,
                        icon: "https://via.placeholder.com/300x450/" + 
                              (isMovie ? "0066cc" : "cc6600") + "/ffffff?text=" + 
                              (isMovie ? "Movie" : "TV") + "+" + i,
                        rating: (60 + (i % 40)) // 60-100 rating
                    });
                }
                
                offset = endId;
                page.haveMore(offset < 100);
                
            } catch (error) {
                console.error("Failed to load more content: " + error.message);
                page.haveMore(false);
            }
        }, 1500); // Simulate network delay
    }
    
    page.asyncPaginator = loadMoreContent;
    loadMoreContent();
});

// Trending content page
new page.Route(PLUGIN_PREFIX + ':trending', function(page) {
    page.type = "directory";
    page.metadata.title = "Trending Now";
    
    try {
        var cacheKey = "trending_content";
        var cachedData = getCachedData(cacheKey);
        
        var trendingItems;
        if (cachedData) {
            trendingItems = cachedData;
        } else {
            // Fetch trending content (using comments as trending items)
            var comments = makeRequest(utils.buildUrl('/comments', { _limit: 15 }));
            
            trendingItems = comments.map(function(comment, index) {
                var isMovie = index % 3 !== 0; // Mix of movies and shows
                var baseItem = isMovie ? 
                    transformToMovie({ id: comment.id, title: comment.name, body: comment.body }) :
                    transformToTVShow({ id: comment.id, title: comment.name });
                
                return {
                    id: baseItem.id,
                    title: baseItem.title,
                    description: utils.sanitizeText(comment.body),
                    type: isMovie ? 'movie' : 'show',
                    poster: isMovie ? baseItem.poster : baseItem.poster,
                    rating: baseItem.rating,
                    year: baseItem.year,
                    trendingRank: index + 1
                };
            });
            
            setCachedData(cacheKey, trendingItems);
        }
        
        trendingItems.forEach(function(item) {
            var route = item.type === 'movie' ? 
                PLUGIN_PREFIX + ":movie:" + item.id : 
                PLUGIN_PREFIX + ":show:" + item.id;
            
            page.appendItem(route, item.type === 'movie' ? "video" : "directory", {
                title: "#" + item.trendingRank + " " + item.title,
                description: item.description.substring(0, 100) + "...",
                icon: item.poster,
                year: item.year,
                rating: parseFloat(item.rating) * 10
            });
        });
        
        page.loading = false;
    } catch (error) {
        page.error("Failed to load trending content: " + error.message);
    }
});

// Search landing page with a Movian search item and fixed suggestions.
// The query field opens Movian's keyboard and routes the entered text below.
new page.Route(PLUGIN_PREFIX + ':search', function(page) {
    page.type = "directory";
    page.metadata.title = "Search Content";
    page.appendItem(PLUGIN_PREFIX + ":search:", "search", { title: "Search" });
    
    // Add search suggestions
    var suggestions = ["action movies", "comedy shows", "drama series", "sci-fi films", "thriller movies"];
    
    page.appendPassiveItem("separator", null, {
        title: "Search Suggestions"
    });
    
    suggestions.forEach(function(suggestion) {
        page.appendItem(PLUGIN_PREFIX + ":search:" + encodeURIComponent(suggestion), "directory", {
            title: "Search: " + suggestion,
            description: "Find content matching '" + suggestion + "'",
            icon: "dataroot://res/svg/Search.svg"
        });
    });
    
    page.loading = false;
});

// Advanced search implementation with caching and filtering
new page.Route(PLUGIN_PREFIX + ':search:(.*)', function(page, query) {
    page.type = "directory";
    var searchTerm;
    try { searchTerm = decodeURIComponent(query); } catch (e) { searchTerm = query; }
    page.metadata.title = "Search: " + searchTerm;
    page.metadata.icon = "dataroot://res/svg/Search.svg";
    page.loading = true;
    
    try {
        var normalizedQuery = searchTerm.toLowerCase().trim();
        
        if (normalizedQuery.length < 2) {
            page.appendPassiveItem("label", null, {
                title: "Search Query Too Short: enter at least 2 characters to search"
            });
            page.loading = false;
            return;
        }
        
        // Check cache for search results
        var cacheKey = "search_" + normalizedQuery;
        var cachedResults = getCachedData(cacheKey);
        
        var results;
        if (cachedResults) {
            console.log("Using cached search results for: " + normalizedQuery);
            results = cachedResults;
        } else {
            console.log("Performing new search for: " + normalizedQuery);
            
            // Fetch content for searching
            var posts = makeRequest(API_BASE_URL + '/posts');
            var albums = makeRequest(API_BASE_URL + '/albums');
            
            if (!posts || !albums) {
                throw new Error("Failed to fetch content for search");
            }
            
            // Search in movies (posts)
            var movieResults = posts.filter(function(post) {
                return post.title.toLowerCase().indexOf(normalizedQuery) !== -1 ||
                       post.body.toLowerCase().indexOf(normalizedQuery) !== -1;
            }).slice(0, 10).map(function(post) {
                var movie = transformToMovie(post);
                return {
                    type: 'movie',
                    data: movie,
                    relevance: calculateRelevance(post, normalizedQuery)
                };
            });
            
            // Search in TV shows (albums)
            var tvResults = albums.filter(function(album) {
                return album.title.toLowerCase().indexOf(normalizedQuery) !== -1;
            }).slice(0, 10).map(function(album) {
                var show = transformToTVShow(album);
                return {
                    type: 'tv',
                    data: show,
                    relevance: calculateRelevance(album, normalizedQuery)
                };
            });
            
            // Combine and sort by relevance
            results = movieResults.concat(tvResults)
                .sort(function(a, b) {
                    return b.relevance - a.relevance;
                })
                .slice(0, 20);
            
            setCachedData(cacheKey, results);
        }
        
        // Display results
        if (results.length === 0) {
            page.appendPassiveItem("separator", null, {
                title: "No Results Found"
            });
            
            page.appendPassiveItem("label", null, {
                title: "No matches for '" + searchTerm + "'. Try different keywords or check spelling."
            });
            
            // Suggest alternative searches
            var suggestions = ["action", "comedy", "drama", "thriller"];
            page.appendPassiveItem("separator", null, {
                title: "Search Suggestions"
            });
            
            suggestions.forEach(function(suggestion) {
                page.appendItem(PLUGIN_PREFIX + ":search:" + encodeURIComponent(suggestion), "directory", {
                    title: "Search: " + suggestion,
                    description: "Try searching for " + suggestion,
                    icon: "dataroot://res/svg/Search.svg"
                });
            });
        } else {
            page.appendPassiveItem("separator", null, {
                title: "Search Results (" + results.length + " found)"
            });
            
            results.forEach(function(result) {
                var item = result.data;
                var route = result.type === 'movie' ? 
                    PLUGIN_PREFIX + ":movie:" + item.id : 
                    PLUGIN_PREFIX + ":show:" + item.id;
                
                var itemType = result.type === 'movie' ? "video" : "directory";
                
                page.appendItem(route, itemType, {
                    title: item.title + " (" + (result.type === 'movie' ? 'Movie' : 'TV Show') + ")",
                    description: item.description ? 
                        item.description.substring(0, 100) + "..." : 
                        "No description available",
                    icon: item.poster,
                    year: item.year,
                    rating: parseFloat(item.rating) * 10,
                    genre: item.genre
                });
            });
        }
        
        page.loading = false;
        
    } catch (error) {
        handlePageError(page, error, "search");
    }
});

// Search relevance calculation - Best Practice: Implement smart search ranking
/*
 * Title matches score more than body matches. Exact titles score highest,
 * followed by prefix and substring matches; short titles get a small bonus.
 * Scores only order the sample matches and are not a confidence percentage.
 */
function calculateRelevance(item, query) {
    var score = 0;
    var title = (item.title || '').toLowerCase();
    var body = (item.body || '').toLowerCase();
    
    // Exact title match gets highest score
    if (title === query) {
        score += 100;
    } else if (title.indexOf(query) === 0) {
        // Title starts with query
        score += 50;
    } else if (title.indexOf(query) !== -1) {
        // Title contains query
        score += 25;
    }
    
    // Body content matches
    if (body.indexOf(query) !== -1) {
        score += 10;
    }
    
    // Boost score for shorter titles (more specific matches)
    if (title.length < 50) {
        score += 5;
    }
    
    return score;
}

// Register one entry in Movian's global search results.
// Selecting it opens the plugin's query route.
new page.Searcher(plugin.title, Plugin.path + "logo.png", function(page, query) {
    page.appendItem(PLUGIN_PREFIX + ':search:' + encodeURIComponent(query), "directory", {
        title: 'Search "' + query + '" in ' + plugin.title
    });
    page.entries = 1;
    page.loading = false;
});

// Routes, services, and timers are released by Movian when the plugin unloads.

// Plugin initialization and status logging
console.log("=== Content Provider Plugin Initialization ===");
console.log("Plugin ID: " + plugin.id);
console.log("Plugin Version: " + plugin.version);
console.log("API Base URL: " + API_BASE_URL);
console.log("Cache enabled: " + (config.enableCache ? "Yes" : "No"));
console.log("Items per page: " + (config.itemsPerPage || 20));
console.log("Max cache entries: " + MAX_CACHE_ENTRIES);
console.log("Cache duration: " + (CACHE_DURATION / 1000 / 60) + " minutes");
console.log("=== Plugin loaded successfully! ===");

console.log("Plugin initialization took " + (Date.now() - startTime) + "ms");