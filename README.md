# NTI Job Fair Applier

Automate your application process for the NTI Job Fair. This tool helps you fill redundant data (Name, Phone, Email, CV) into Tally.so job forms automatically.

## 🚀 Getting Started

### Prerequisites
- Node.js installed (v18 or v20 recommended).
- Google Chrome installed.

### Installation

1.  **Install Dependencies**:
    ```bash
    # Install Server dependencies
    cd server
    npm install

    # Install Client dependencies
    cd ../client
    npm install
    ```

2.  **Run the Application**:
    You need two terminal windows.

    **Terminal 1 (Server):**
    ```bash
    cd server
    node index.js
    ```

    **Terminal 2 (Client):**
    ```bash
    cd client
    npm run dev
    ```

3.  **Open the App**:
    Visit `http://localhost:5173` in your browser.

## 🛠 Features

- **CV Auto-Upload**: Automatically selects your CV file for upload fields.
- **Form Pre-filling**: Fills Name, Email, and Phone.
- **Bulk Mode**: Opens generic chunks of tabs for manual review.
- **Single Mode**: Navigates one-by-one to keep you focused.

## ⚠️ Important Notes

- **Browser Automation**: The app uses a controlled Chrome window ("Automation Browser") to perform actions. This is necessary to securely upload files on your behalf.
- **Login State**: If you need to apply via LinkedIn, **log in** inside the Automation Browser window once. The session persists as long as the window is open.
- **CV Path**: Provide the **Absolute Path** to your CV (e.g., `C:\Users\Name\Documents\cv.pdf`) or upload it via the UI.

## 📄 License
Internal Tool.
