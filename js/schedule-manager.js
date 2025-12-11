/**
 * ==========================================
 * COMIC-CON SCHEDULE MANAGER
 * ==========================================
 * 
 * This module manages the display and interaction of Comic-Con session schedules.
 * It provides the following functionality:
 * 
 * 1. Load Sessions from LocalStorage:
 *    - Retrieves session data stored by the registration form
 *    - Initializes the schedule view on page load
 * 
 * 2. Display Sessions in Table:
 *    - Renders sessions in a responsive HTML table
 *    - Shows time, session title, fandom category, notes, and action buttons
 *    - Includes colored badges for each fandom type
 * 
 * 3. Interactive Feature #1 - Filter by Fandom:
 *    - Filter buttons for All, Anime, Superheroes, Gaming, Sci-Fi, Fantasy
 *    - Dynamically updates table to show only selected fandom sessions
 *    - Highlights the currently active filter
 * 
 * 4. Interactive Feature #2 - Sort Sessions:
 *    - Sort by time slot (9 AM → 5 PM order)
 *    - Sort alphabetically by fandom category
 *    - Visual feedback showing which sort is active
 * 
 * 5. Additional Features:
 *    - Delete sessions with confirmation
 *    - Edit session placeholder (expandable)
 *    - Update stats (total sessions, unique fandoms)
 *    - Show/hide empty state message
 *    - Export sessions to JSON
 *    - Clear all sessions (with warning)
 * 
 * ==========================================
 */

// ==========================================
// STATE VARIABLES - Track application state
// ==========================================

/**
 * allSessions: Array of all session objects from localStorage
 * Each session object contains: id, attendeeName, email, sessionTitle, 
 * timeSlot, fandomCategory, cosplayNotes, registeredAt
 * @type {Array}
 */
let allSessions = [];

/**
 * filteredSessions: Array of sessions matching current filter criteria
 * Updated when user applies a fandom filter
 * @type {Array}
 */
let filteredSessions = [];

/**
 * currentFilter: Active fandom filter
 * Values: 'all' or specific fandom name (Anime, Superheroes, Gaming, Sci-Fi, Fantasy)
 * @type {String}
 */
let currentFilter = 'all';

/**
 * currentSortBy: Active sort option
 * Values: 'time' (chronological) or 'fandom' (alphabetical)
 * @type {String}
 */
let currentSortBy = 'time';

// ==========================================
// INITIALIZATION - Runs when DOM loads
// ==========================================

/**
 * DOMContentLoaded Event Listener
 * Executes once when HTML document is fully loaded and parsed
 * Sets up the entire schedule management system
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('✨ Comic-Con Schedule Manager Initializing ✨');
    
    // Step 1: Fetch stored session data from browser's localStorage
    // This retrieves data saved by the registration form (comiccon.html)
    loadSessionsFromLocalStorage();
    console.log(`Loaded ${allSessions.length} sessions from localStorage`);
    
    // Step 2: Render the schedule table with all loaded sessions
    // This displays sessions in the HTML table element
    renderSchedule();
    
    // Step 3: Update the statistics footer
    // Shows total session count and unique fandom count
    updateStats();
    
    // Step 4: Initialize event listeners for filter buttons
    // User can click fandom buttons to filter the schedule
    setupFilterButtons();
    console.log('Filter buttons initialized');
    
    // Step 5: Initialize event listeners for sort buttons
    // User can click sort buttons to change session order
    setupSortButtons();
    console.log('Sort buttons initialized');
    
    // Step 6: Handle empty state display
    // Shows "No sessions registered" message if no data exists
    updateEmptyState();
    console.log('Schedule Manager initialization complete ✨');
});

// ==========================================
// DATA LOADING FUNCTIONS
// ==========================================

/**
 * Load all sessions from browser localStorage
 * 
 * This function retrieves the 'comicconSessions' data from localStorage.
 * Data is stored as a JSON string and must be parsed back to JavaScript objects.
 * 
 * Flow:
 * 1. Check if 'comicconSessions' key exists in localStorage
 * 2. If exists: parse the JSON string into an array of objects
 * 3. If not exists: initialize as empty array
 * 4. Create a working copy for filtering operations
 * 
 * Why needed:
 * - Restores user's session data when they return to this page
 * - Ensures data persists between page refreshes and browser sessions
 */
function loadSessionsFromLocalStorage() {
    // Retrieve the stored sessions JSON string from localStorage
    // Returns null if key doesn't exist
    const stored = localStorage.getItem('comicconSessions');
    
    // Parse JSON string to JavaScript array
    // Use ternary operator: if stored exists, parse it; otherwise use empty array
    allSessions = stored ? JSON.parse(stored) : [];
    
    // Create a complete copy of all sessions for filtering operations
    // Using spread operator [...] ensures we don't modify the original array
    filteredSessions = [...allSessions];
    
    // Log result for debugging purposes
    if (allSessions.length > 0) {
        console.log(`✓ Loaded ${allSessions.length} session(s) from localStorage`);
        console.log('Sample session:', allSessions[0]); // Show structure of first session
    } else {
        console.log('⚠ No sessions found in localStorage');
    }
}

// ==========================================
// RENDERING FUNCTIONS - Display data
// ==========================================

/**
 * Render the complete schedule table
 * 
 * This function handles all table rendering logic:
 * 1. Clears previous table data
 * 2. Applies current sorting to filtered sessions
 * 3. Creates table rows for each session
 * 4. Appends rows to DOM
 * 
 * The table updates whenever:
 * - User applies a filter
 * - User changes sort order
 * - User deletes a session
 * 
 * Why separate function:
 * - Allows us to re-render when state changes
 * - Keeps rendering logic centralized and reusable
 * - Makes code easier to maintain and debug
 */
function renderSchedule() {
    // Get reference to table body element where rows will be inserted
    const tableBody = document.getElementById('tableBody');
    
    // Clear any existing rows from previous render
    // This prevents duplicate entries and ensures clean refresh
    tableBody.innerHTML = '';
    
    // Apply current sorting to the filtered sessions
    // sortSessions() respects the currentSortBy variable ('time' or 'fandom')
    const sessionsToDisplay = sortSessions(filteredSessions);
    
    // If no sessions match current filter, exit early
    // Empty state message will be shown by updateEmptyState() function
    if (sessionsToDisplay.length === 0) {
        console.log('No sessions to display - empty table');
        return;
    }
    
    // Loop through each session and create a table row for it
    // forEach is used because we don't need the index
    sessionsToDisplay.forEach(session => {
        // Create a new table row element for this session
        const row = createTableRow(session);
        
        // Add the row to the table body in the DOM
        tableBody.appendChild(row);
    });
    
    console.log(`✓ Rendered ${sessionsToDisplay.length} session(s) in table`);
}

/**
 * Create a single table row (TR element) for a session
 * 
 * This function creates the HTML structure for one table row containing:
 * - Time slot (9 AM, 11 AM, etc.)
 * - Session title (bolded)
 * - Fandom category (with colored badge)
 * - Cosplay notes preview (truncated to 30 chars)
 * - Action buttons (Edit, Delete)
 * 
 * Parameters:
 * @param {Object} session - The session object to display
 *   Expected properties: id, timeSlot, sessionTitle, fandomCategory, cosplayNotes
 * 
 * Returns:
 * @returns {HTMLTableRowElement} The created table row element
 */
function createTableRow(session) {
    // Create a new table row element
    const row = document.createElement('tr');
    
    // ===== Process Cosplay Notes =====
    // Show first 30 characters of notes, or "No notes" if empty
    const notesPreview = session.cosplayNotes 
        ? session.cosplayNotes.substring(0, 30) + (session.cosplayNotes.length > 30 ? '...' : '')
        : 'No notes';
    // The full notes text is shown in the title attribute for hover tooltip
    
    // ===== Create Fandom Badge Class =====
    // Convert fandom name to CSS class format
    // Example: 'Sci-Fi' → 'fandom-sci-fi' (lowercase, replace hyphens)
    const fandomClass = `fandom-${session.fandomCategory.toLowerCase().replace('-', '')}`;
    
    // ===== Populate row with HTML =====
    // Set innerHTML to insert time, title, fandom badge, notes, and action buttons
    row.innerHTML = `
        <td>${session.timeSlot}</td>
        <td><strong>${session.sessionTitle}</strong></td>
        <td><span class="fandom-badge ${fandomClass}">${session.fandomCategory}</span></td>
        <td title="${session.cosplayNotes || 'No notes'}">${notesPreview}</td>
        <td>
            <button class="btn-action btn-edit" onclick="editSession(${session.id})">Edit</button>
            <button class="btn-action btn-delete" onclick="deleteSession(${session.id})">Delete</button>
        </td>
    `;
    
    return row;
}

// ==========================================
// SESSION MANAGEMENT FUNCTIONS
// ==========================================

/**
 * Edit session (placeholder for future expansion)
 * 
 * Current implementation: Shows an alert with session ID
 * 
 * Future enhancements could include:
 * - Open a modal form with session details
 * - Allow user to modify any session field
 * - Save changes back to localStorage
 * - Validate updated data before saving
 * 
 * Parameters:
 * @param {Number} sessionId - Unique identifier of session to edit
 */
function editSession(sessionId) {
    // Currently just alerts the user that edit was selected
    alert('Edit feature: Session ' + sessionId + ' selected for editing.');
    
    // TODO: In production, implement full edit functionality
    console.log(`Edit requested for session ID: ${sessionId}`);
}

/**
 * Delete a session from schedule
 * 
 * Process:
 * 1. Ask user to confirm deletion (prevent accidental loss)
 * 2. Filter out the deleted session from allSessions array
 * 3. Save updated array back to localStorage
 * 4. Reset filter to 'all' to show remaining sessions
 * 5. Reload data and re-render everything
 * 6. Update statistics
 * 7. Check if should show empty state
 * 
 * Parameters:
 * @param {Number} sessionId - Unique identifier of session to delete
 */
function deleteSession(sessionId) {
    // Confirmation dialog prevents accidental deletions
    // User must click OK to proceed with deletion
    if (confirm('Are you sure you want to delete this session?')) {
        // Create new array without the deleted session
        // filter() returns a new array containing only sessions that don't match the ID
        allSessions = allSessions.filter(session => session.id !== sessionId);
        
        // Persist the change to browser's localStorage
        // Convert array back to JSON string for storage
        localStorage.setItem('comicconSessions', JSON.stringify(allSessions));
        console.log(`✓ Session ${sessionId} deleted from localStorage`);
        
        // Reset filter back to 'all' to show all remaining sessions
        // This prevents confusing filtered view after deletion
        currentFilter = 'all';
        
        // Reload all data from storage (now excluding deleted session)
        loadSessionsFromLocalStorage();
        
        // Re-render the table with remaining sessions
        renderSchedule();
        
        // Recalculate statistics (fewer total, possibly fewer fandoms)
        updateStats();
        
        // Update empty state (show message if no sessions remain)
        updateEmptyState();
        
        // Reset filter button highlights
        // Remove active state from all filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Add active state back to 'All' button
        // This provides visual feedback that we've reset the filter
        if (document.querySelector('[data-filter="all"]')) {
            document.querySelector('[data-filter="all"]').classList.add('active');
        }
        
        console.log(`✓ Schedule updated - ${allSessions.length} session(s) remaining`);
    } else {
        // User clicked Cancel - don't delete anything
        console.log(`Delete cancelled by user`);
    }
}

// ==========================================
// SORTING & FILTERING FUNCTIONS
// ==========================================

/**
 * Sort sessions array based on current sort option
 * 
 * Two sort modes:
 * 
 * 1. SORT BY TIME:
 *    - Arranges sessions in chronological order: 9 AM → 11 AM → 1 PM → 3 PM → 5 PM
 *    - Uses a predefined timeOrder array for proper sequencing
 *    - indexOf() method compares positions in the time array
 *    - Sessions at unknown times sort to end
 * 
 * 2. SORT BY FANDOM:
 *    - Arranges sessions alphabetically by fandom name
 *    - Uses localeCompare() for proper string comparison
 *    - Results: Anime, Fantasy, Gaming, Sci-Fi, Superheroes
 *    - Maintains original order for same fandom values
 * 
 * Parameters:
 * @param {Array} sessions - Array of session objects to sort
 * 
 * Returns:
 * @returns {Array} New sorted array (doesn't modify original)
 */
function sortSessions(sessions) {
    // Create a copy to avoid modifying the original array
    // Using spread operator ensures we don't change filteredSessions
    const sessionsCopy = [...sessions];
    
    // Check which sort mode is currently active
    if (currentSortBy === 'time') {
        // ===== CHRONOLOGICAL SORT =====
        // Define the correct time order (9 AM is first, 5 PM is last)
        const timeOrder = ['9 AM', '11 AM', '1 PM', '3 PM', '5 PM'];
        
        // Sort using the time order array
        sessionsCopy.sort((a, b) => {
            // Find index of each session's time in timeOrder array
            const indexA = timeOrder.indexOf(a.timeSlot);
            const indexB = timeOrder.indexOf(b.timeSlot);
            
            // Return difference (negative = a comes first, positive = b comes first)
            return indexA - indexB;
        });
        
        console.log('✓ Sorted by: Time (9 AM → 5 PM)');
        
    } else if (currentSortBy === 'fandom') {
        // ===== ALPHABETICAL SORT =====
        // Sort fandom names A-Z
        sessionsCopy.sort((a, b) => {
            // localeCompare() provides proper alphabetical sorting
            // Returns: -1 (a first), 0 (equal), 1 (b first)
            return a.fandomCategory.localeCompare(b.fandomCategory);
        });
        
        console.log('✓ Sorted by: Fandom (A-Z)');
    }
    
    return sessionsCopy;
}

/**
 * Update the statistics footer display
 * 
 * Calculates and displays:
 * 1. Total Sessions: Count of all registered sessions
 * 2. Sessions Registered: Duplicate of total (for footer layout)
 * 3. Fandoms Represented: Count of unique fandom categories
 * 
 * Why track unique fandoms:
 * - Shows diversity of attendee interests
 * - Helps event organizers plan better
 * - Interesting metric for event statistics
 * 
 * How to count unique fandoms:
 * 1. Map each session to its fandomCategory
 * 2. Create a Set (removes duplicates)
 * 3. Get the size of the Set
 */
function updateStats() {
    // Get total count of all sessions
    const totalSessions = allSessions.length;
    
    // Calculate unique fandoms:
    // 1. allSessions.map(s => s.fandomCategory) → ['Anime', 'Superheroes', 'Anime', ...]
    // 2. new Set(...) → removes duplicates → {'Anime', 'Superheroes', ...}
    // 3. .size → counts unique items → 5
    const uniqueFandoms = new Set(allSessions.map(s => s.fandomCategory)).size;
    
    // Update DOM elements with calculated values
    document.getElementById('totalSessions').textContent = totalSessions;
    document.getElementById('sessionCount').textContent = totalSessions;
    document.getElementById('fandomCount').textContent = uniqueFandoms;
    
    console.log(`📊 Stats updated: ${totalSessions} sessions, ${uniqueFandoms} fandom(s)`);
}

/**
 * Update empty state visibility
 * 
 * Shows "No Sessions" message when appropriate:
 * - When no sessions exist in localStorage
 * - After all sessions are deleted
 * 
 * Hides the message when:
 * - Sessions exist and should be displayed
 * 
 * Implementation:
 * - Uses CSS classes to control visibility
 * - Hides table, shows message (or vice versa)
 * - Cleaner than removing/recreating DOM elements
 */
function updateEmptyState() {
    // Get references to empty state message and schedule table
    const emptyState = document.getElementById('emptyState');
    const scheduleWrapper = document.querySelector('.schedule-wrapper');
    
    // If no sessions exist, show empty state and hide table
    if (allSessions.length === 0) {
        emptyState.classList.add('show');
        scheduleWrapper.style.display = 'none';
        console.log('ℹ Empty state shown - no sessions registered');
    } else {
        // If sessions exist, hide empty state and show table
        emptyState.classList.remove('show');
        scheduleWrapper.style.display = 'block';
        console.log('ℹ Empty state hidden - sessions are available');
    }
}

// ==========================================
// INTERACTIVE FEATURES - User interactions
// ==========================================

/**
 * Initialize filter buttons with event listeners
 * INTERACTIVE FEATURE #1: Filter by Fandom Category
 * 
 * This function:
 * 1. Finds all filter button elements in the DOM
 * 2. Attaches click event listener to each button
 * 3. Executes filtering logic when button is clicked
 * 
 * User Experience:
 * - Click "Anime" button → only shows Anime sessions
 * - Click "All" button → shows all sessions
 * - Active button is highlighted with different styling
 * - Console logs show which filter is active and session count
 */
function setupFilterButtons() {
    // Get all filter buttons from the DOM
    // These buttons have class 'filter-btn' and attribute 'data-filter'
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    // Attach click event to each button
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Get the fandom type from button's data attribute
            // Example: data-filter="Anime" → 'Anime'
            const filter = this.getAttribute('data-filter');
            
            // Update the current filter state variable
            currentFilter = filter;
            console.log(`Filter button clicked: ${filter}`);
            
            // ===== Update UI - Visual Feedback =====
            // Remove 'active' class from all buttons first
            filterButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add 'active' class only to clicked button
            // This provides visual feedback showing which filter is selected
            this.classList.add('active');
            
            // ===== Filter the Sessions Array =====
            if (filter === 'all') {
                // 'All' button: show complete list
                filteredSessions = [...allSessions];
                console.log(`Filtered to: ALL (${filteredSessions.length} sessions)`);
            } else {
                // Specific fandom button: show only matching sessions
                // filter() method returns new array with matching items
                filteredSessions = allSessions.filter(session => 
                    session.fandomCategory === filter
                );
                console.log(`Filtered to: ${filter} (${filteredSessions.length} sessions)`);
            }
            
            // Re-render the schedule table with filtered sessions
            // renderSchedule() automatically applies current sort order
            renderSchedule();
            
            // Update statistics (may show different fandom count)
            updateStats();
        });
    });
    
    console.log('✓ Filter buttons initialized');
}

/**
 * Initialize sort buttons with event listeners
 * INTERACTIVE FEATURE #2: Sort Sessions
 * 
 * This function:
 * 1. Finds the sort buttons in the DOM
 * 2. Sets up click handlers for each sort option
 * 3. Changes sort order and updates visual feedback
 * 
 * Sort Options:
 * - By Time: Chronological order (9 AM → 5 PM)
 * - By Fandom: Alphabetical order (A → Z)
 * 
 * User Experience:
 * - Click "Sort by Time" → sessions reorder chronologically
 * - Click "Sort by Fandom" → sessions reorder alphabetically
 * - Active sort button is highlighted with accent color
 */
function setupSortButtons() {
    // Get references to both sort buttons
    const sortByTimeBtn = document.getElementById('sortByTime');
    const sortByFandomBtn = document.getElementById('sortByFandom');
    
    // ===== SORT BY TIME BUTTON =====
    sortByTimeBtn.addEventListener('click', function() {
        // Update sort state to time-based sorting
        currentSortBy = 'time';
        console.log('Sort button clicked: Time');
        
        // Update button appearance to show it's active
        // Active button gets accent color (yellow/gold)
        sortByTimeBtn.style.background = 'var(--accent-color)';
        sortByTimeBtn.style.color = '#000';
        
        // Reset other button to default appearance
        sortByFandomBtn.style.background = '';
        sortByFandomBtn.style.color = '';
        
        // Re-render with new sort order
        // renderSchedule() uses currentSortBy variable
        renderSchedule();
        
        console.log('Sorted by: Time (9 AM → 5 PM)');
    });
    
    // ===== SORT BY FANDOM BUTTON =====
    sortByFandomBtn.addEventListener('click', function() {
        // Update sort state to fandom-based sorting
        currentSortBy = 'fandom';
        console.log('Sort button clicked: Fandom');
        
        // Update button appearance to show it's active
        sortByFandomBtn.style.background = 'var(--accent-color)';
        sortByFandomBtn.style.color = '#000';
        
        // Reset other button to default appearance
        sortByTimeBtn.style.background = '';
        sortByTimeBtn.style.color = '';
        
        // Re-render with new sort order
        renderSchedule();
        
        console.log('Sorted by: Fandom (A-Z)');
    });
    
    // ===== SET INITIAL STATE =====
    // By default, sort by time is active
    // Update the button styling to match the initial currentSortBy = 'time'
    sortByTimeBtn.style.background = 'var(--accent-color)';
    sortByTimeBtn.style.color = '#000';
    
    console.log('✓ Sort buttons initialized (default: Time)');
}

// ==========================================
// UTILITY FUNCTIONS - Helper methods
// ==========================================

/**
 * Add sample/demo data to localStorage for testing
 * 
 * Purpose:
 * - Quickly populate the schedule with demo data
 * - Test filtering, sorting, and deletion features
 * - Demonstrate the app functionality without manual registration
 * 
 * Demo Data Includes:
 * - 5 sample sessions from different fandoms
 * - Real-looking attendee names (from pop culture)
 * - Varied time slots and cosplay descriptions
 * - Realistic session titles
 * 
 * Usage:
 * Call addSampleData() in browser console to populate immediately
 * Then call location.reload() to refresh the page
 * Or manually call this function from code for testing
 * 
 * Note: Overwrites existing sessions - use with caution!
 */
function addSampleData() {
    // Create array of sample sessions with realistic data
    const sampleSessions = [
        {
            // Tony Stark (Iron Man) attending Superhero Showdown at 9 AM
            id: 1001,
            attendeeName: 'Tony Stark',
            email: 'tony@stark.com',
            sessionTitle: 'Superhero Showdown',
            timeSlot: '9 AM',
            fandomCategory: 'Superheroes',
            cosplayNotes: 'Iron Man suit armor',
            registeredAt: new Date().toLocaleString()
        },
        {
            // Naruto Uzumaki (Naruto anime) attending Anime Deep Dive at 11 AM
            id: 1002,
            attendeeName: 'Naruto Uzumaki',
            email: 'naruto@village.com',
            sessionTitle: 'Anime Deep Dive',
            timeSlot: '11 AM',
            fandomCategory: 'Anime',
            cosplayNotes: 'Orange jumpsuit and headband',
            registeredAt: new Date().toLocaleString()
        },
        {
            // Link (Legend of Zelda) attending Gaming Future at 1 PM
            id: 1003,
            attendeeName: 'Link',
            email: 'link@hyrule.com',
            sessionTitle: 'Gaming Future',
            timeSlot: '1 PM',
            fandomCategory: 'Gaming',
            cosplayNotes: 'Green tunic and sword',
            registeredAt: new Date().toLocaleString()
        },
        {
            // Spock (Star Trek) attending Sci-Fi Exploration at 3 PM
            id: 1004,
            attendeeName: 'Spock',
            email: 'spock@starfleet.com',
            sessionTitle: 'Sci-Fi Exploration',
            timeSlot: '3 PM',
            fandomCategory: 'Sci-Fi',
            cosplayNotes: 'Starfleet uniform and pointy ears',
            registeredAt: new Date().toLocaleString()
        },
        {
            // Gandalf (Lord of the Rings) attending Fantasy Realms at 5 PM
            id: 1005,
            attendeeName: 'Gandalf',
            email: 'gandalf@middle-earth.com',
            sessionTitle: 'Fantasy Realms',
            timeSlot: '5 PM',
            fandomCategory: 'Fantasy',
            cosplayNotes: 'Gray robes and wizard staff',
            registeredAt: new Date().toLocaleString()
        }
    ];
    
    // Convert array to JSON string and store in localStorage
    localStorage.setItem('comicconSessions', JSON.stringify(sampleSessions));
    console.log('✓ Sample data added for testing');
    console.log('5 demo sessions loaded into localStorage');
    console.log('Reloading page to display sample data...');
    
    // Reload page to show the new sample data
    // This calls DOMContentLoaded which loads and displays the data
    location.reload();
}

/**
 * Export current sessions to JSON file
 * 
 * Purpose:
 * - Create a downloadable backup of schedule data
 * - Share schedule data with others
 * - Import data into other applications
 * 
 * Process:
 * 1. Convert sessions array to formatted JSON string
 * 2. Create a Blob (binary data) from the JSON string
 * 3. Create a temporary download link
 * 4. Trigger download with user's browser
 * 5. Clean up temporary link
 * 
 * Output File:
 * - Filename: comic-con-schedule.json
 * - Location: User's Downloads folder
 * - Format: Pretty-printed JSON (indented for readability)
 */
function exportSessions() {
    // Convert array to JSON string with 2-space indentation for readability
    const dataStr = JSON.stringify(allSessions, null, 2);
    
    // Create a Blob (Binary Large Object) containing the JSON data
    // Blob constructor: (content array, { type: MIME type })
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    // Create a temporary URL pointing to the Blob
    // This URL exists only in memory until we revoke it
    const url = URL.createObjectURL(dataBlob);
    
    // Create an <a> element to trigger download
    const link = document.createElement('a');
    
    // Set the download URL to our Blob URL
    link.href = url;
    
    // Set the filename for the downloaded file
    link.download = 'comic-con-schedule.json';
    
    // Programmatically click the link to start download
    // This simulates user clicking a download link
    link.click();
    
    // Optional: Revoke the URL to free up memory
    // This tells the browser we're done with this object URL
    // (Not strictly necessary for single use, but good practice)
    // URL.revokeObjectURL(url);
    
    console.log('✓ Sessions exported to file: comic-con-schedule.json');
    console.log(`Exported ${allSessions.length} session(s)`);
}

/**
 * Clear all sessions from localStorage
 * 
 * ⚠️ WARNING: This is destructive and cannot be undone!
 * 
 * Purpose:
 * - Reset the schedule to empty state
 * - Start fresh with new data
 * - Test empty state functionality
 * 
 * Safety Features:
 * - Requires confirmation dialog before proceeding
 * - Logs warning message to console
 * - User must manually click OK button
 * 
 * Process if confirmed:
 * 1. Remove comicconSessions key from localStorage
 * 2. Reset all state variables to empty arrays
 * 3. Reload data (which is now empty)
 * 4. Re-render everything (shows empty state message)
 * 5. Update statistics (all zeros)
 */
function clearAllSessions() {
    // Confirmation dialog with scary warning message
    // If user clicks Cancel, nothing happens
    if (confirm('⚠️ WARNING: This will delete ALL sessions! Are you sure?')) {
        // User confirmed - proceed with deletion
        
        // Remove the sessions key from localStorage completely
        localStorage.removeItem('comicconSessions');
        console.log('✓ Removed comicconSessions from localStorage');
        
        // Reset all state variables to empty
        allSessions = [];
        filteredSessions = [];
        
        // Reload from storage (which is now empty)
        loadSessionsFromLocalStorage();
        
        // Re-render table (will be empty)
        renderSchedule();
        
        // Update stats (will show 0)
        updateStats();
        
        // Show empty state message
        updateEmptyState();
        
        console.log('✓ All sessions cleared successfully');
        console.log('Schedule is now empty');
    } else {
        // User clicked Cancel - abort operation
        console.log('✓ Clear operation cancelled by user');
    }
}
