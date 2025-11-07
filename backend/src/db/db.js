import initSqlJs from 'sql.js';
import { v4 as uuidv4 } from 'uuid';

let SQL;
let db;

const DATABASE_NAME = 'expense_tracker_db';

async function initializeDatabase() {
    if (db) {
        return db;
    }

    SQL = await initSqlJs({
        locateFile: file => `https://sql.js.org/dist/${file}`
    });

    // In a test environment, we'll use an in-memory database directly.
    // In a browser environment, we'll try to load from IndexedDB.
    if (typeof window === 'undefined' || !window.indexedDB) { // Check if not in browser or IndexedDB not available
        db = new SQL.Database();
        createSchema();
    } else {
        const savedDb = await loadDatabaseFromIndexedDB();
        if (savedDb) {
            db = new SQL.Database(savedDb);
        } else {
            db = new SQL.Database();
            createSchema();
            await saveDatabaseToIndexedDB(); // Save initial empty schema
        }
    }

    console.log("Database initialized.");
    return db;
}

function createSchema() {
    db.run(`
        CREATE TABLE IF NOT EXISTS categories (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL UNIQUE
        );
    `);
    db.run(`
        CREATE TABLE IF NOT EXISTS expenses (
            id TEXT PRIMARY KEY,
            amount REAL NOT NULL,
            date TEXT NOT NULL,
            category_id TEXT NOT NULL,
            payment_method TEXT NOT NULL,
            description TEXT,
            FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
        );
    `);
    console.log("Database schema created.");
}

async function saveDatabaseToIndexedDB() {
    if (typeof window === 'undefined' || !window.indexedDB) {
        // Not in a browser environment, do nothing
        return;
    }

    if (db) {
        const data = db.export();
        const buffer = new Uint8Array(data);
        const request = indexedDB.open(DATABASE_NAME, 1);

        request.onupgradeneeded = event => {
            const db = event.target.result;
            db.createObjectStore("database", { keyPath: "id" });
        };

        request.onsuccess = event => {
            const db = event.target.result;
            const transaction = db.transaction(["database"], "readwrite");
            const store = transaction.objectStore("database");
            store.put({ id: "main", data: buffer });
            console.log("Database saved to IndexedDB.");
        };

        request.onerror = event => {
            console.error("Error saving database to IndexedDB:", event.target.error);
        };
    }
}

async function loadDatabaseFromIndexedDB() {
    if (typeof window === 'undefined' || !window.indexedDB) {
        return Promise.resolve(null);
    }

    return new Promise((resolve) => {
        const request = indexedDB.open(DATABASE_NAME, 1);

        request.onsuccess = event => {
            const db = event.target.result;
            const transaction = db.transaction(["database"], "readonly");
            const store = transaction.objectStore("database");
            const getRequest = store.get("main");

            getRequest.onsuccess = () => {
                if (getRequest.result && getRequest.result.data) {
                    console.log("Database loaded from IndexedDB.");
                    resolve(getRequest.result.data);
                } else {
                    resolve(null);
                }
            };

            getRequest.onerror = event => {
                console.error("Error loading database from IndexedDB:", event.target.error);
                resolve(null);
            };
        };

        request.onerror = event => {
            console.error("Error opening IndexedDB:", event.target.error);
            resolve(null);
        };

        request.onupgradeneeded = event => {
            // This will run if the database is new or the version is upgraded
            event.target.result.createObjectStore("database", { keyPath: "id" });
        };
    });
}

export { initializeDatabase, db, uuidv4, saveDatabaseToIndexedDB };