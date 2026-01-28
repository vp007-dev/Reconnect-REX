"use client";
import { useState, useRef, useEffect } from "react";
import BackButton from './BackButton';

const ALUMNI_KEYS = [
    "full_name",
    "graduation_year",
    "degree",
    "department",
    "email",
    "phone",
    "university",
    "notes",
];

export default function OCRPage({ onBack }) {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth <= 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // State variables for file, processing status, progress, extracted data, raw text, errors, and UI toggles
    const [uploadedFile, setUploadedFile] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [processingStep, setProcessingStep] = useState("");
    const [progress, setProgress] = useState(0);
    const [extractedData, setExtractedData] = useState(null);
    const [rawText, setRawText] = useState("");
    const [showRawText, setShowRawText] = useState(false);
    const [error, setError] = useState("");
    const fileInputRef = useRef();

    // Builds the prompt to send to AI for extracting structured JSON data
    function buildPrompt(rawText) {
        const exampleFormat = {
            full_name: "John Doe",
            graduation_year: 2022,
            degree: "B.Tech",
            department: "Computer Science",
            email: "john.doe@example.com",
            phone: "+91-9876543210",
            university: "Punjab University",
            notes: "Class representative",
        };

        return `Please convert this alumni text into JSON array of objects with keys: ${ALUMNI_KEYS.join(
            ", "
        )}.
        Correct typos or invalid spacing. Use null for missing values. Output only valid JSON.

        Example:
        [${JSON.stringify(exampleFormat, null, 2)}]

        Text:
        ---
        ${rawText}
        ---`;
    }

    // Sends raw text to the backend API that calls the AI for conversion into JSON data
    async function processWithOpenAI(rawText) {
        try {
            const response = await fetch("/api/openai", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt: buildPrompt(rawText), rawText }),
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error || "OpenAI API request failed");
            }

            const data = await response.json();
            return data.structuredData;
        } catch (e) {
            setError("Failed to convert text to structured data: " + e.message);
            throw e;
        }
    }

    // Reads the uploaded image file and runs OCR text extraction and AI processing
    async function handleFileUpload(file) {
        if (!file) return; // Ignore if no file

        setUploadedFile(file);
        setExtractedData(null);
        setRawText("");
        setError("");
        setIsProcessing(true);
        setProgress(0);
        setProcessingStep("Starting OCR...");

        try {
            // Dynamically import Tesseract only when needed
            const Tesseract = await import('tesseract.js');

            const { data } = await Tesseract.recognize(file, "eng", {
                logger: (m) => {
                    if (m.status === "recognizing text") {
                        setProgress(Math.round(m.progress * 100));
                    }
                },
            });

            const text = data.text;

            if (!text.trim()) throw new Error("No text found in image.");

            setRawText(text);
            setProgress(100);
            setProcessingStep("Converting text to structured data...");

            const structuredData = await processWithOpenAI(text);

            setExtractedData(structuredData);
            setProcessingStep("Done!");
        } catch (e) {
            setError(e.message);
        } finally {
            setIsProcessing(false);
            setProcessingStep("");
            setProgress(0);
        }
    }

    // Handles dropping files onto the upload area
    function handleDrop(event) {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file?.type.startsWith("image/")) {
            handleFileUpload(file);
        } else {
            setError("Please upload a valid image file.");
        }
    }

    // Send extracted data to the backend to save into the database
    async function handlePushToDatabase() {
        if (!extractedData) return;

        setIsProcessing(true);
        setProcessingStep("Saving to database...");

        try {
            const payload = { alumni: extractedData };
            console.log("Sending to database:", JSON.stringify(payload, null, 2));

            const response = await fetch("/api/database", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Saving failed");
            }

            alert(`Successfully saved ${result.insertedCount} records!`);
        } catch (e) {
            setError("Error saving to database: " + e.message);
        } finally {
            setIsProcessing(false);
            setProcessingStep("");
        }
    }

    // Formats field names for display (e.g., full_name -> Full Name)
    function formatFieldName(key) {
        return key
            .replace(/_/g, " ")
            .replace(/\b\w/g, (l) => l.toUpperCase());
    }

    return (
        <div style={{
            minHeight: "100vh",
            padding: isMobile ? "1rem 0.75rem" : "2rem",
            paddingTop: isMobile ? "4rem" : "2rem",
            background: "#ffffff",
            color: "#111111",
            overflowX: "hidden"
        }}>
            <BackButton onBack={onBack} />

            <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
                <h1 style={{
                    fontSize: isMobile ? "1.5rem" : "2rem",
                    marginBottom: isMobile ? "1.5rem" : "2rem",
                    textAlign: "center"
                }}>📄 Upload Alumni Document</h1>

                <div
                    onDrop={handleDrop}
                    onDragOver={(e) => e.preventDefault()}
                    onClick={() => !isProcessing && fileInputRef.current?.click()}
                    style={{
                        background: "#f9fafb",
                        border: error ? "2px dashed #ef4444" : "2px dashed #e2e8f0",
                        borderRadius: isMobile ? "8px" : "12px",
                        padding: isMobile ? "2rem 1rem" : "4rem 2rem",
                        textAlign: "center",
                        cursor: isProcessing ? "not-allowed" : "pointer",
                        marginBottom: isMobile ? "1.5rem" : "2rem",
                        transition: "all 0.3s ease",
                        opacity: isProcessing ? 0.7 : 1,
                    }}
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={(e) => handleFileUpload(e.target.files[0])}
                        accept="image/*"
                        style={{ display: "none" }}
                        disabled={isProcessing}
                    />
                    {!uploadedFile ? (
                        <>
                            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📁</div>
                            <h3>Drop your document here or click to upload</h3>
                            <p style={{ color: "#888", marginTop: "1rem" }}>
                                Supported formats: JPG, PNG, WEBP <br />
                                <small>OCR powered by Tesseract.js + AI</small>
                            </p>
                        </>
                    ) : (
                        <>
                            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>{isProcessing ? "⏳" : error ? "❌" : "✅"}</div>
                            <h3>{uploadedFile.name}</h3>
                            <p style={{ color: error ? "#ef4444" : isProcessing ? "#111111" : "#111111" }}>
                                {error || (isProcessing ? processingStep : "Document processed successfully!")}
                            </p>
                        </>
                    )}
                </div>

                {isProcessing && (
                    <div style={{ background: "#f8fafc", padding: "2rem", borderRadius: "12px", marginBottom: "2rem", textAlign: "center", border: "1px solid #e2e8f0" }}>
                        <div
                            style={{
                                width: "50px",
                                height: "50px",
                                border: "4px solid #e2e8f0",
                                borderTop: "4px solid #111111",
                                borderRadius: "50%",
                                animation: "spin 1s linear infinite",
                                margin: "0 auto 1rem",
                            }}
                        ></div>
                        <h3>Processing Document...</h3>
                        <p style={{ color: "#111111", marginTop: "1rem" }}>{processingStep}</p>
                        {progress > 0 && progress < 100 && (
                            <>
                                <div
                                    style={{
                                        background: "#333",
                                        height: "10px",
                                        borderRadius: "5px",
                                        overflow: "hidden",
                                        marginTop: "1rem",
                                        maxWidth: "300px",
                                        margin: "1rem auto",
                                    }}
                                >
                                    <div
                                        style={{
                                            height: "100%",
                                            width: `${progress}%`,
                                            background: "linear-gradient(90deg, #111111, #333333)",
                                            borderRadius: "5px",
                                            transition: "width 0.3s ease",
                                        }}
                                    />
                                </div>
                                <p style={{ color: "#888", fontSize: "0.9rem" }}>OCR Progress: {progress}%</p>
                            </>
                        )}
                    </div>
                )}

                {error && (
                    <div
                        style={{
                            background: "#fef2f2",
                            border: "1px solid #ef4444",
                            padding: "1rem",
                            borderRadius: "8px",
                            marginBottom: "2rem",
                            color: "#ef4444",
                        }}
                    >
                        <h4>❌ Error Processing Document</h4>
                        <p>{error}</p>
                        <button
                            style={{
                                background: "#ef4444",
                                color: "white",
                                border: "none",
                                padding: "0.5rem 1rem",
                                borderRadius: "6px",
                                cursor: "pointer",
                                marginTop: "0.5rem",
                            }}
                            onClick={() => {
                                setError("");
                                setUploadedFile(null);
                                setExtractedData(null);
                                setRawText("");
                            }}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {rawText && !isProcessing && !error && (
                    <div style={{ background: "#f8fafc", padding: "2rem", borderRadius: "12px", marginBottom: "2rem", border: "1px solid #e2e8f0" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                            <h3>📝 Extracted Text</h3>
                            <button
                                style={{
                                    background: "#6b7280",
                                    color: "white",
                                    border: "none",
                                    padding: "0.5rem 1rem",
                                    borderRadius: "6px",
                                    cursor: "pointer",
                                }}
                                onClick={() => setShowRawText(!showRawText)}
                            >
                                {showRawText ? "Hide" : "Show"} Raw Text
                            </button>
                        </div>
                        {showRawText && (
                            <pre
                                style={{
                                    background: "#f1f5f9",
                                    color: "#111111",
                                    border: "1px solid #e2e8f0",
                                    padding: "1rem",
                                    borderRadius: "8px",
                                    fontFamily: "monospace",
                                    fontSize: "0.9rem",
                                    maxHeight: "300px",
                                    overflow: "auto",
                                    whiteSpace: "pre-wrap",
                                }}
                            >
                                {rawText}
                            </pre>
                        )}
                    </div>
                )}

                {extractedData && !isProcessing && !error && (
                    <div style={{ background: "#f8fafc", padding: "2rem", borderRadius: "12px", marginBottom: "2rem", border: "1px solid #e2e8f0" }}>
                        <h3 style={{ marginBottom: "1.5rem", color: "#111111" }}>
                            ✅ Structured Alumni Data ({extractedData.length} records found)
                        </h3>
                        {extractedData.map((alumnus, i) => (
                            <div
                                key={i}
                                style={{
                                    background: "#ffffff",
                                    border: "1px solid #e2e8f0",
                                    borderRadius: "12px",
                                    marginBottom: i < extractedData.length - 1 ? "2rem" : "0",
                                }}
                            >
                                <div style={{ background: "#111111", color: "white", padding: "1rem", fontWeight: "bold" }}>
                                    Alumni Record #{i + 1}: {alumnus.full_name || "Unknown"}
                                </div>
                                <table style={{ width: "100%", borderCollapse: "collapse", color: "#111111" }}>
                                    <thead>
                                        <tr style={{ background: "#f1f5f9" }}>
                                            <th style={{ padding: "1rem", textAlign: "left", borderRight: "1px solid #e2e8f0" }}>Field</th>
                                            <th style={{ padding: "1rem", textAlign: "left" }}>Value</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {ALUMNI_KEYS.map((key, idx) => (
                                            <tr
                                                key={key}
                                                style={{ background: idx % 2 === 0 ? "#ffffff" : "#f8fafc", borderBottom: "1px solid #e2e8f0" }}
                                            >
                                                <td style={{ padding: "0.75rem 1rem", fontWeight: "bold", borderRight: "1px solid #e2e8f0", width: "30%" }}>
                                                    {key.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                                                </td>
                                                <td style={{ padding: "0.75rem 1rem" }}>
                                                    {alumnus[key] || <span style={{ fontStyle: "italic", color: "#888" }}>Not found</span>}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ))}

                        <div style={{ marginTop: "2rem", display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
                            <button
                                disabled={isProcessing}
                                onClick={handlePushToDatabase}
                                style={{
                                    background: isProcessing ? "#e2e8f0" : "#111111",
                                    color: "white",
                                    border: "none",
                                    padding: "1rem 2rem",
                                    borderRadius: "8px",
                                    cursor: isProcessing ? "not-allowed" : "pointer",
                                    fontSize: "1rem",
                                    fontWeight: "bold",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.5rem",
                                }}
                            >
                                🗄️ Save to Alumni Database
                            </button>

                            <button
                                onClick={() => {
                                    const dataStr = JSON.stringify(extractedData, null, 2);
                                    const blob = new Blob([dataStr], { type: "application/json" });
                                    const url = URL.createObjectURL(blob);
                                    const link = document.createElement("a");
                                    link.href = url;
                                    link.download = `alumni_data_${Date.now()}.json`;
                                    link.click();
                                }}
                                style={{
                                    background: "#6b7280",
                                    color: "white",
                                    border: "none",
                                    padding: "1rem 2rem",
                                    borderRadius: "8px",
                                    cursor: "pointer",
                                    fontSize: "1rem",
                                    fontWeight: "bold",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.5rem",
                                }}
                            >
                                💾 Download JSON file
                            </button>

                            <button
                                onClick={() => {
                                    setUploadedFile(null);
                                    setExtractedData(null);
                                    setRawText("");
                                    setError("");
                                }}
                                style={{
                                    background: "#ef4444",
                                    color: "white",
                                    border: "none",
                                    padding: "1rem 2rem",
                                    borderRadius: "8px",
                                    cursor: "pointer",
                                    fontSize: "1rem",
                                    fontWeight: "bold",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.5rem",
                                }}
                            >
                                🔄 Process New Document
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
