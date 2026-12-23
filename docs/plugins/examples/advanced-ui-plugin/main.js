/**
 * Advanced UI Plugin Example for Movian API v2.
 *
 * Demonstrates routes, settings, movian/store, properties, and item lists.
 * Component, layout, animation, and interaction rows are placeholders.
 * No custom GLW view files or animation handlers are included.
 */

// Import required Movian modules
var page = require('movian/page');
var service = require('movian/service');
var prop = require('movian/prop');
var settings = require('movian/settings');
var store = require('movian/store');

// Plugin configuration
var PLUGIN_PREFIX = 'advanced-ui-plugin';

// Initialize persistent storage
var storage = store.create('advanced-ui-plugin-data');

// Create main service entry
service.create("Advanced UI Demo", PLUGIN_PREFIX + ":start", "other", true, Plugin.path + "logo.svg");

// Create property nodes before settings callbacks can call updateTheme.
var uiState = {
    selectedItem: prop.createRoot(),
    themeData: prop.createRoot()
};

// Plugin settings for UI customization
settings.globalSettings(Plugin.id, "Advanced UI Plugin", Plugin.path + "logo.svg", "UI Customization");

settings.createDivider("Theme Options");

settings.createMultiOpt("theme", "UI Theme", [
    ["default", "Default Theme", true],
    ["dark", "Dark Theme"],
    ["light", "Light Theme"],
    ["custom", "Custom Theme"]
], function(value) {
    console.log("Theme changed to: " + value);
    storage.theme = value;
    updateTheme();
});


settings.createDivider("Layout Options");

settings.createMultiOpt("layoutStyle", "Layout Style", [
    ["grid", "Grid Layout", true],
    ["list", "List Layout"],
    ["card", "Card Layout"],
    ["mosaic", "Mosaic Layout"]
], function(value) {
    console.log("Layout style: " + value);
    storage.layoutStyle = value;
});

settings.createInt("itemSpacing", "Item Spacing", 10, 0, 50, 5, "px", function(value) {
    console.log("Item spacing: " + value + "px");
    storage.itemSpacing = value;
});

settings.createBool("showItemDetails", "Show Item Details", true, function(value) {
    console.log("Item details " + (value ? "shown" : "hidden"));
    storage.showItemDetails = value;
});


// Initialize UI state
uiState.selectedItem.value = null;
uiState.themeData.value = {
    primaryColor: "#0066cc",
    secondaryColor: "#cc6600", 
    backgroundColor: "#000000",
    textColor: "#ffffff"
};

// Theme management
function getThemeData(themeName) {
    var themes = {
        default: {
            primaryColor: "#0066cc",
            secondaryColor: "#cc6600",
            backgroundColor: "#000000",
            textColor: "#ffffff",
            accentColor: "#00cc66"
        },
        dark: {
            primaryColor: "#333333",
            secondaryColor: "#666666",
            backgroundColor: "#111111",
            textColor: "#eeeeee",
            accentColor: "#0099ff"
        },
        light: {
            primaryColor: "#ffffff",
            secondaryColor: "#f0f0f0",
            backgroundColor: "#fafafa",
            textColor: "#333333",
            accentColor: "#007acc"
        },
        custom: {
            primaryColor: "#8e44ad",
            secondaryColor: "#e74c3c",
            backgroundColor: "#2c3e50",
            textColor: "#ecf0f1",
            accentColor: "#f39c12"
        }
    };
    
    return themes[themeName] || themes.default;
}

// Update theme when settings change
function updateTheme() {
    var themeName = storage.theme || "default";
    var themeData = getThemeData(themeName);
    uiState.themeData.value = themeData;
    console.log("Theme updated to: " + themeName);
}

// Animation helpers
// Custom UI components data
var demoItems = [
    {
        id: 1,
        title: "Card Names",
        description: "Placeholder record displayed by the active skin's list view.",
        type: "demo",
        category: "Interactive",
        rating: 4.5,
        year: 2024,
        thumbnail: "dataroot://res/svg/List.svg",
        metadata: {
            duration: "5 min",
            difficulty: "Intermediate",
            features: ["Hover effect name", "Animation name", "Click-handler name"]
        }
    },
    {
        id: 2,
        title: "List Names",
        description: "Placeholder record displayed by the active skin's list view.",
        type: "demo",
        category: "Layout",
        rating: 4.8,
        year: 2024,
        thumbnail: "dataroot://res/svg/List.svg",
        metadata: {
            duration: "3 min",
            difficulty: "Advanced",
            features: ["Renderer name", "Sorting name", "Filtering name"]
        }
    },
    {
        id: 3,
        title: "Animation Names",
        description: "Placeholder record displayed by the active skin's list view.",
        type: "demo",
        category: "Animation",
        rating: 4.7,
        year: 2024,
        thumbnail: "dataroot://res/svg/Play.svg",
        metadata: {
            duration: "7 min",
            difficulty: "Advanced",
            features: ["Transition name", "Keyframe name", "Easing name"]
        }
    },
    {
        id: 4,
        title: "Control Names",
        description: "Placeholder record displayed by the active skin's list view.",
        type: "demo",
        category: "Controls",
        rating: 4.6,
        year: 2024,
        thumbnail: "dataroot://res/svg/Command.svg",
        metadata: {
            duration: "4 min",
            difficulty: "Intermediate",
            features: ["Slider name", "Toggle name", "Field name"]
        }
    },
    {
        id: 5,
        title: "Visualization Names",
        description: "Placeholder record displayed by the active skin's list view.",
        type: "demo",
        category: "Visualization",
        rating: 4.9,
        year: 2024,
        thumbnail: "dataroot://res/svg/Script.svg",
        metadata: {
            duration: "6 min",
            difficulty: "Advanced",
            features: ["Chart name", "Graph name", "Data label"]
        }
    },
    {
        id: 6,
        title: "Layout Names",
        description: "Placeholder record displayed by the active skin's list view.",
        type: "demo",
        category: "Layout",
        rating: 4.4,
        year: 2024,
        thumbnail: "dataroot://res/svg/List.svg",
        metadata: {
            duration: "5 min",
            difficulty: "Intermediate",
            features: ["Responsive name", "Adaptive name", "Breakpoint name"]
        }
    },
    {
        id: 7,
        title: "Navigation Examples",
        description: "Placeholder record displayed by the active skin's list view.",
        type: "demo",
        category: "Navigation",
        rating: 4.2,
        year: 2024,
        thumbnail: "dataroot://res/svg/NavRight.svg",
        metadata: {
            duration: "2 min",
            difficulty: "Basic",
            features: ["Menu names", "Route names", "No handlers"]
        }
    },
    {
        id: 8,
        title: "Media Examples",
        description: "Placeholder record displayed by the active skin's list view.",
        type: "demo",
        category: "Media",
        rating: 4.3,
        year: 2024,
        thumbnail: "dataroot://res/svg/Movie.svg",
        metadata: {
            duration: "3 min",
            difficulty: "Basic",
            features: ["Player names", "Image names", "No controls"]
        }
    },
    {
        id: 9,
        title: "Data Examples",
        description: "Placeholder record displayed by the active skin's list view.",
        type: "demo",
        category: "Data",
        rating: 4.6,
        year: 2024,
        thumbnail: "dataroot://res/svg/Script.svg",
        metadata: {
            duration: "4 min",
            difficulty: "Intermediate",
            features: ["Chart names", "Table names", "No rendering"]
        }
    },
    {
        id: 10,
        title: "Button Names",
        description: "Placeholder record displayed by the active skin's list view.",
        type: "demo",
        category: "Components",
        rating: 4.1,
        year: 2024,
        thumbnail: "dataroot://res/svg/Command.svg",
        metadata: {
            duration: "2 min",
            difficulty: "Basic",
            features: ["Button names", "No controls", "Passive rows"]
        }
    },
    {
        id: 11,
        title: "Card Names",
        description: "Placeholder record displayed by the active skin's list view.",
        type: "demo",
        category: "Components",
        rating: 4.4,
        year: 2024,
        thumbnail: "dataroot://res/svg/List.svg",
        metadata: {
            duration: "3 min",
            difficulty: "Intermediate",
            features: ["Card names", "No widgets", "Passive rows"]
        }
    },
    {
        id: 12,
        title: "Theme Data Examples",
        description: "Placeholder record displayed by the active skin's list view.",
        type: "demo",
        category: "Theme",
        rating: 4.5,
        year: 2024,
        thumbnail: "dataroot://res/svg/Settings.svg",
        metadata: {
            duration: "3 min",
            difficulty: "Intermediate",
            features: ["Color strings", "Stored selection", "No skin styling"]
        }
    },
    {
        id: 13,
        title: "Form Names",
        description: "Placeholder record displayed by the active skin's list view.",
        type: "demo",
        category: "Interactions",
        rating: 4.0,
        year: 2024,
        thumbnail: "dataroot://res/svg/Command.svg",
        metadata: {
            duration: "2 min",
            difficulty: "Basic",
            features: ["Field labels", "No handlers", "Passive rows"]
        }
    },
    {
        id: 14,
        title: "List Names",
        description: "Placeholder record displayed by the active skin's list view.",
        type: "demo",
        category: "Components",
        rating: 4.3,
        year: 2024,
        thumbnail: "dataroot://res/svg/List.svg",
        metadata: {
            duration: "3 min",
            difficulty: "Basic",
            features: ["List names", "No custom renderer", "Passive rows"]
        }
    }
];

// Main page route with custom view
new page.Route(PLUGIN_PREFIX + ':start', function(page) {
    page.type = "directory";
    page.metadata.title = "Advanced UI Demo";
    page.metadata.icon = Plugin.path + "logo.svg";
    
    // No custom .view is included; let the active skin render the item list.
    
    // Update theme
    updateTheme();
    
    // Bind UI state properties to page
    page.metadata.uiState = uiState;
    page.metadata.theme = uiState.themeData.value;
    page.metadata.layoutStyle = storage.layoutStyle || "grid";
    
    // Navigation sections
    page.appendItem(PLUGIN_PREFIX + ":components", "directory", {
        title: "🧩 UI Component Entries",
        description: "Placeholder rows; no custom component views are included.",
        icon: "dataroot://res/svg/List.svg",
        metadata: {
            section: "components",
            color: uiState.themeData.value.primaryColor
        }
    });
    
    page.appendItem(PLUGIN_PREFIX + ":layouts", "directory", {
        title: "📐 Layout Entries",
        description: "Sample item rows rendered by the active skin's directory view.",
        icon: "dataroot://res/svg/List.svg",
        metadata: {
            section: "layouts",
            color: uiState.themeData.value.secondaryColor
        }
    });
    
    page.appendItem(PLUGIN_PREFIX + ":animations", "directory", {
        title: "✨ Animation Placeholders",
        description: "Names only; this plugin does not run animations.",
        icon: "dataroot://res/svg/Play.svg",
        metadata: {
            section: "animations",
            color: uiState.themeData.value.accentColor
        }
    });
    
    page.appendItem(PLUGIN_PREFIX + ":interactive", "directory", {
        title: "🎮 Interaction Placeholders",
        description: "Names only; no interaction handlers are registered.",
        icon: "dataroot://res/svg/Command.svg",
        metadata: {
            section: "interactive",
            color: "#e74c3c"
        }
    });
    
    page.appendItem(PLUGIN_PREFIX + ":themes", "directory", {
        title: "🎨 Theme Data",
        description: "Stored theme color values, not skin styling.",
        icon: "dataroot://res/svg/Settings.svg",
        metadata: {
            section: "themes",
            color: "#9b59b6"
        }
    });
    
    page.appendItem(PLUGIN_PREFIX + ":showcase", "directory", {
        title: "🏆 Sample Items",
        description: "Sample metadata records shown in the active skin's list view.",
        icon: "dataroot://res/svg/Star.svg",
        metadata: {
            section: "showcase",
            color: "#f39c12"
        }
    });
    
    page.loading = false;
});

// UI Components section
new page.Route(PLUGIN_PREFIX + ':components', function(page) {
    page.type = "directory";
    page.metadata.title = "UI Components";
    
    // No component .view files are included.
    
    // Component categories
    var components = [
        {
            name: "Buttons & Controls",
            description: "Placeholder names shown as passive list rows.",
            route: PLUGIN_PREFIX + ":components:buttons",
            icon: "dataroot://res/svg/Command.svg"
        },
        {
            name: "Cards & Panels",
            description: "Placeholder names shown as passive list rows.",
            route: PLUGIN_PREFIX + ":components:cards",
            icon: "dataroot://res/svg/List.svg"
        },
        {
            name: "Lists & Grids",
            description: "Placeholder names shown as passive list rows.",
            route: PLUGIN_PREFIX + ":components:lists",
            icon: "dataroot://res/svg/List.svg"
        },
        {
            name: "Navigation",
            description: "Placeholder names shown as passive list rows.",
            route: PLUGIN_PREFIX + ":components:navigation",
            icon: "dataroot://res/svg/NavRight.svg"
        },
        {
            name: "Media Elements",
            description: "Placeholder names shown as passive list rows.",
            route: PLUGIN_PREFIX + ":components:media",
            icon: "dataroot://res/svg/Movie.svg"
        },
        {
            name: "Data Display",
            description: "Placeholder names shown as passive list rows.",
            route: PLUGIN_PREFIX + ":components:data",
            icon: "dataroot://res/svg/Script.svg"
        }
    ];
    
    components.forEach(function(component) {
        page.appendItem(component.route, "directory", {
            title: component.name,
            description: component.description,
            icon: component.icon,
            metadata: {
                componentType: component.name.toLowerCase().replace(/\s+/g, '_'),
                theme: uiState.themeData.value
            }
        });
    });
    
    page.loading = false;
});

// Layout Examples section
new page.Route(PLUGIN_PREFIX + ':layouts', function(page) {
    page.type = "directory";
    page.metadata.title = "Layout Examples";
    
    // No layout .view files are included.
    
    var layouts = [
        {
            name: "Grid Layouts",
            description: "Placeholder item names; the active skin renders this list.",
            items: 12,
            style: "grid"
        },
        {
            name: "Flexbox Layouts", 
            description: "Placeholder item names; the active skin renders this list.",
            items: 8,
            style: "flex"
        },
        {
            name: "Card Layouts",
            description: "Placeholder item names; the active skin renders this list.",
            items: 15,
            style: "cards"
        },
        {
            name: "List Layouts",
            description: "Placeholder item names; the active skin renders this list.",
            items: 20,
            style: "list"
        }
    ];
    
    layouts.forEach(function(layout, index) {
        page.appendItem(PLUGIN_PREFIX + ":layout:" + layout.style, "directory", {
            title: layout.name,
            description: layout.description + " (" + layout.items + " items)",
            icon: "dataroot://res/svg/List.svg",
            metadata: {
                layoutStyle: layout.style,
                itemCount: layout.items,
                index: index
            }
        });
    });
    
    page.loading = false;
});

// Animations section
new page.Route(PLUGIN_PREFIX + ':animations', function(page) {
    page.type = "directory";
    page.metadata.title = "Animations & Transitions";
    
    var animations = [
        {
            name: "Fade Transitions",
            description: "Placeholder name; no fade runs.",
            type: "fade"
        },
        {
            name: "Slide Animations",
            description: "Placeholder name; no sliding transition runs.",
            type: "slide"
        },
        {
            name: "Scale Effects",
            description: "Placeholder name; no scaling runs.",
            type: "scale"
        },
        {
            name: "Rotation Effects",
            description: "Placeholder name; no rotation runs.",
            type: "rotate"
        },
        {
            name: "Complex Sequences",
            description: "Placeholder name; no sequence runs.",
            type: "sequence"
        }
    ];
    
    animations.forEach(function(animation) {
        page.appendPassiveItem("label", null, {
            title: animation.name + " — " + animation.description
        });
    });
    
    page.loading = false;
});

// Interactive Elements section
new page.Route(PLUGIN_PREFIX + ':interactive', function(page) {
    page.type = "directory";
    page.metadata.title = "Interactive Elements";
    
    // Interactive demo items
    var interactiveItems = [
        {
            title: "Button Interactions",
            description: "Placeholder name; no button action is registered.",
            type: "buttons"
        },
        {
            title: "Form Controls",
            description: "Placeholder name; no form controls are included.",
            type: "forms"
        },
        {
            title: "Drag & Drop",
            description: "Placeholder name; no drag-and-drop handler is registered.",
            type: "dragdrop"
        },
        {
            title: "Gesture Handling",
            description: "Placeholder name; no gesture handler is registered.",
            type: "gestures"
        },
        {
            title: "Keyboard Navigation",
            description: "Placeholder name; no keyboard handler is registered.",
            type: "keyboard"
        }
    ];
    
    interactiveItems.forEach(function(item) {
        page.appendPassiveItem("label", null, {
            title: item.title + " — " + item.description
        });
    });
    
    page.loading = false;
});

// Theme Gallery section
new page.Route(PLUGIN_PREFIX + ':themes', function(page) {
    page.type = "directory";
    page.metadata.title = "Theme Gallery";
    
    var themes = ["default", "dark", "light", "custom"];
    
    themes.forEach(function(themeName) {
        var themeData = getThemeData(themeName);
        var isActive = (storage.theme || "default") === themeName;
        
        page.appendItem(PLUGIN_PREFIX + ":theme:" + themeName, "directory", {
            title: themeName.charAt(0).toUpperCase() + themeName.slice(1) + " Theme" + (isActive ? " (Active)" : ""),
            description: "Open stored color values for " + themeName + "; apply changes the stored selection only.",
            icon: "dataroot://res/svg/Settings.svg",
            metadata: {
                theme: themeData,
                themeName: themeName,
                isActive: isActive
            }
        });
    });
    
    page.loading = false;
});

// Showcase section with complete examples
new page.Route(PLUGIN_PREFIX + ':showcase', function(page) {
    page.type = "directory";
    page.metadata.title = "UI Showcase";
    
    // No showcase .view file is included.
    
    // Use the demo items with enhanced presentation
    demoItems.forEach(function(item) {
        var layoutStyle = storage.layoutStyle || "grid";
        
        page.appendItem(PLUGIN_PREFIX + ":demo:" + item.id, "directory", {
            title: item.title,
            description: item.description,
            icon: item.thumbnail,
            year: item.year,
            rating: item.rating * 20, // Convert to 0-100 scale
            genre: item.category,
            metadata: {
                item: item,
                layoutStyle: layoutStyle,
                theme: uiState.themeData.value,
                showDetails: storage.showItemDetails
            }
        });
    });
    
    page.loading = false;
});

// Individual demo item pages
new page.Route(PLUGIN_PREFIX + ':demo:(\\d+)$', function(page, itemId) {
    var item = demoItems.filter(function(i) { return i.id == itemId; })[0];
    
    if (!item) {
        page.error("Demo item not found");
        return;
    }
    
    page.type = "directory";
    page.metadata.title = item.title;
    page.metadata.icon = item.thumbnail;
    
    // No demo-item .view file is included.
    
    // Set selected item in UI state
    uiState.selectedItem.value = item;
    
    // Item details
    page.appendItem("", "separator", {
        title: "Demo Information"
    });
    
    page.appendPassiveItem("label", null, {
        title: "Category: " + item.category + " — Rating: " + item.rating + "/5 — Duration: " + item.metadata.duration + " — Difficulty: " + item.metadata.difficulty
    });
    
    page.appendPassiveItem("label", null, {
        title: "Description fields: " + item.metadata.features.join(", ")
    });
    
    page.appendItem("", "separator", {
        title: "Placeholder Entries"
    });
    page.appendPassiveItem("label", null, {
        title: "No interaction, animation, layout, or source subroute is implemented."
    });
    
    page.loading = false;
});

// Layout demonstration routes
new page.Route(PLUGIN_PREFIX + ':layout:(.*)', function(page, layoutType) {
    page.type = "directory";
    page.metadata.title = layoutType.charAt(0).toUpperCase() + layoutType.slice(1) + " Layout";
    
    // No custom layout .view files are included.
    
    // Generate items based on layout type
    var itemCount = layoutType === "list" ? 20 : layoutType === "cards" ? 15 : 12;
    
    for (var i = 1; i <= itemCount; i++) {
        var itemTitle = layoutType.charAt(0).toUpperCase() + layoutType.slice(1) + " Item " + i;
        var itemDesc = "Placeholder row under the " + layoutType + " layout name.";
        
        page.appendPassiveItem("label", null, {
            title: itemTitle + " — " + itemDesc
        });
    }
    
    page.loading = false;
});

// Theme preview routes
new page.Route(PLUGIN_PREFIX + ':theme:(.*)', function(page, themeName) {
    page.type = "directory";
    page.metadata.title = themeName.charAt(0).toUpperCase() + themeName.slice(1) + " Theme Preview";
    
    var themeData = getThemeData(themeName);
    
    // Temporarily apply theme for preview
    page.metadata.theme = themeData;
    
    // No theme-preview .view file is included.
    
    // Theme information
    page.appendItem("", "separator", {
        title: "Theme Colors"
    });
    
    page.appendPassiveItem("label", null, {
        title: "Primary Color: " + themeData.primaryColor
    });
    
    page.appendPassiveItem("label", null, {
        title: "Secondary Color: " + themeData.secondaryColor
    });
    
    page.appendPassiveItem("label", null, {
        title: "Accent Color: " + themeData.accentColor
    });
    
    // Sample content with theme applied
    page.appendItem("", "separator", {
        title: "Sample Content"
    });
    
    for (var i = 1; i <= 6; i++) {
        page.appendPassiveItem("label", null, {
            title: "Sample Item " + i + " — theme " + themeName
        });
    }
    
    // Apply theme action
    page.appendItem(PLUGIN_PREFIX + ":apply-theme:" + themeName, "directory", {
        title: "Select This Theme",
        description: "Change the stored setting to " + themeName + "; it does not style the active skin.",
        icon: "dataroot://res/svg/Check.svg"
    });
    
    page.loading = false;
});

// Apply theme route
new page.Route(PLUGIN_PREFIX + ':apply-theme:(.*)', function(page, themeName) {
    // Select the option so the settings callback updates the stored theme data.
    if (!(themeName in settings.nodes.theme.options)) {
        page.error("Theme not found");
        return;
    }
    prop.select(settings.nodes.theme.options[themeName]);
    
    page.type = "directory";
    page.metadata.title = "Theme Applied";
    
    page.appendPassiveItem("label", null, {
        title: "Stored theme selection: " + themeName
    });
    
    page.appendItem(PLUGIN_PREFIX + ":themes", "directory", {
        title: "← Back to Theme Gallery",
        description: "Return to theme selection",
        icon: "dataroot://res/svg/ArrowLeft.svg"
    });
    
    page.loading = false;
});

// Component detail routes
new page.Route(PLUGIN_PREFIX + ':components:(.*)', function(page, componentType) {
    page.type = "directory";
    page.metadata.title = componentType.charAt(0).toUpperCase() + componentType.slice(1) + " Components";
    
    // No component-detail .view files are included.
    
    // Generate component examples based on type
    var examples = getComponentExamples(componentType);
    
    examples.forEach(function(example, index) {
        page.appendPassiveItem("label", null, {
            title: example.title + " — " + example.description
        });
    });
    
    page.loading = false;
});

// Helper function to get component examples
function getComponentExamples(componentType) {
    var examples = {
        buttons: [
            { title: "Primary Button", description: "Placeholder name; no button widget is included." },
            { title: "Secondary Button", description: "Placeholder name; no button widget is included." },
            { title: "Icon Button", description: "Placeholder name; no button widget is included." },
            { title: "Toggle Button", description: "Placeholder name; no button widget is included." }
        ],
        cards: [
            { title: "Basic Card", description: "Placeholder name; no card widget is included." },
            { title: "Media Card", description: "Placeholder name; no card widget is included." },
            { title: "Interactive Card", description: "Placeholder name; no interaction is included." },
            { title: "Expandable Card", description: "Placeholder name; no card widget is included." }
        ],
        lists: [
            { title: "Simple List", description: "Placeholder name; no custom list is included." },
            { title: "Rich List", description: "Placeholder name; no custom list is included." },
            { title: "Grouped List", description: "Placeholder name; no custom list is included." },
            { title: "Virtual List", description: "Placeholder name; no custom list is included." }
        ],
        navigation: [
            { title: "Tab Navigation", description: "Placeholder name; no tabs are included." },
            { title: "Breadcrumbs", description: "Placeholder name; no breadcrumb widget is included." },
            { title: "Sidebar Menu", description: "Placeholder name; no sidebar widget is included." },
            { title: "Pagination", description: "Placeholder name; no pagination control is included." }
        ],
        media: [
            { title: "Video Player", description: "Placeholder name; no player widget is included." },
            { title: "Image Gallery", description: "Placeholder name; no gallery is included." },
            { title: "Audio Player", description: "Placeholder name; no player widget is included." },
            { title: "Media Carousel", description: "Placeholder name; no carousel is included." }
        ],
        data: [
            { title: "Bar Chart", description: "Placeholder name; no chart is rendered." },
            { title: "Line Graph", description: "Placeholder name; no graph is rendered." },
            { title: "Pie Chart", description: "Placeholder name; no chart is rendered." },
            { title: "Data Table", description: "Placeholder name; no table is rendered." }
        ]
    };
    
    return examples[componentType] || [];
}

// Property subscriptions for reactive UI updates
prop.subscribe(uiState.themeData, function(type) {
    console.log("Theme data property event: " + type);
});

prop.subscribe(uiState.selectedItem, function(type) {
    console.log("Selected item property event: " + type);
});

// Plugin initialization
console.log("Advanced UI Plugin loaded successfully!");

// Initialize default values
if (storage.theme === undefined) storage.theme = "default";
if (storage.layoutStyle === undefined) storage.layoutStyle = "grid";
if (storage.itemSpacing === undefined) storage.itemSpacing = 10;
if (storage.showItemDetails === undefined) storage.showItemDetails = true;

// Set initial theme
updateTheme();

console.log("UI State initialized with theme:", storage.theme);
console.log("Layout style:", storage.layoutStyle);