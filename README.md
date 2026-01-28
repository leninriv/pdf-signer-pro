<div align="center">
  <div style="background-color: #4f46e5; padding: 12px; border-radius: 12px; display: inline-block; margin-bottom: 16px; box-shadow: 0 4px 6px -1px rgba(79, 70, 229, 0.1), 0 2px 4px -1px rgba(79, 70, 229, 0.06);">
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20 19.5v.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8.5L20 7.5V20l-2-2.5-2 2.5"/>
      <path d="M14 2v6h6"/>
    </svg>
  </div>
  <h1 style="font-size: 2.5rem; font-weight: 800; background: linear-gradient(to right, #4f46e5, #7c3aed); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin-bottom: 1rem;">
    PDF Signer Pro
  </h1>
  <p style="font-size: 1.25rem; color: #4b5563; max-width: 600px; margin: 0 auto 2rem;">
    Secure, client-side digital signatures for your PDF documents using .p12 certificates.
  </p>
</div>



<img width="888" height="821" alt="Captura desde 2026-01-27 22-25-34" src="https://github.com/user-attachments/assets/cd7f5b17-d873-47b1-8856-0dc3b6be5015" />





**PDF Signer Pro** is a modern web application that allows you to digitally sign PDF documents directly in your browser. Unlike other services, **your private data never leaves your device**. Both the PDF and your .p12 certificate are processed locally using advanced client-side libraries.

## ✨ Key Features

*   **🔒 100% Local Processing:** Your files and passwords are processed entirely in your browser memory. Nothing is ever uploaded to a server.
*   **🔑 Standard Support:** Works with standard PKCS#12 (`.p12` or `.pfx`) personal certificates.
*   **✍️ Visual Stamp:** Automatically adds a professional visual stamp with your name, organization, and signing date.
*   **🛡️ Certificate Verification:** Validates your certificate password and extracts signer details before signing.
*   **⚡ Modern UI:** Built with a beautiful, responsive interface using React and Tailwind CSS.

## 🛠️ Technology Stack

*   **Runtime:** Node.js
*   **Framework:** [React](https://react.dev/) + [Vite](https://vitejs.dev/)
*   **Styling:** [Tailwind CSS](https://tailwindcss.com/)
*   **PDF Manipulation:** [pdf-lib](https://pdf-lib.js.org/)
*   **Cryptography:** [node-forge](https://github.com/digitalbazaar/forge)

## 🚀 Run Locally

Ensure you have **Node.js** installed on your machine.

1.  **Clone the repository** (if applicable) or download the source.

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Start the development server:**
    ```bash
    npm run dev
    ```

4.  **Open your browser:**
    Navigate to `http://localhost:5173` (or the URL shown in your terminal).

## 📖 How to Use

1.  **Upload PDF**: Drag & drop your PDF file into the designated area.
2.  **Upload Certificate**: Drag & drop your `.p12` or `.pfx` certificate file.
3.  **Sign**: Click "Continuar para Firmar".
4.  **Authenticate**: Enter your certificate password when prompted.
5.  **Download**: Once signed, preview the signer details and click "Descargar PDF Firmado" to save your Certified document.

---

> [!NOTE]
> This application is a client-side demonstration of digital signing. For legally binding signatures in specific jurisdictions (like eIDAS), ensure your use case matches the compliance requirements of your certificates.
