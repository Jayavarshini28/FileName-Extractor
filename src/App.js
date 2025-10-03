import React, { useState, useRef } from "react";
import * as XLSX from "xlsx";
import "./App.css";

export default function App() {
  const [students, setStudents] = useState([]);
  const [isFolder, setIsFolder] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);

  // Handle file/folder selection
  const handleFileChange = async (e) => {
    setIsLoading(true);
    const files = Array.from(e.target.files);
    const extracted = [];

    files.forEach((file) => {
      const nameWithoutExt = file.name.replace(/\.[^/.]+$/, ""); // remove extension
      const parts = nameWithoutExt.split(/[-_]/); // split by "-" or "_"

      if (parts.length >= 2) {
        const roll = parts[0].trim();
        const studentName = parts.slice(1).join(" ").trim();
        extracted.push({ roll, name: studentName, fileName: file.name });
      }
    });

    setStudents(extracted);
    setIsLoading(false);
  };

  // Handle toggle between file and folder selection
  const handleToggleMode = () => {
    setIsFolder(!isFolder);
    setStudents([]);
    // Reset file inputs
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (folderInputRef.current) folderInputRef.current.value = "";
  };

  // Export to Excel
  const exportToExcel = () => {
    if (students.length === 0) return;

    const worksheet = XLSX.utils.json_to_sheet(students);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");

    XLSX.writeFile(workbook, "students.xlsx");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-blue-50 to-indigo-100 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 animate-fade-in">
            📂 Roll Number & Name Extractor
          </h1>
          <p className="text-gray-600 text-lg">
            Extract student information from file and folder names
          </p>
        </div>

        {/* Selection Mode Toggle */}
        <div className="flex justify-center mb-6">
          <div className="bg-white rounded-full p-1 shadow-lg border border-gray-200">
            <button
              onClick={handleToggleMode}
              className={`px-6 py-3 rounded-full transition-all duration-300 font-semibold ${
                !isFolder
                  ? "bg-purple-600 text-white shadow-md"
                  : "text-gray-600 hover:text-purple-600"
              }`}
            >
              📄 Select Files
            </button>
            <button
              onClick={handleToggleMode}
              className={`px-6 py-3 rounded-full transition-all duration-300 font-semibold ${
                isFolder
                  ? "bg-purple-600 text-white shadow-md"
                  : "text-gray-600 hover:text-purple-600"
              }`}
            >
              📁 Select Folder
            </button>
          </div>
        </div>

        {/* File Upload Section */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6 border border-gray-100">
          <div className="flex flex-col items-center">
            <div className="mb-4">
              <div className="text-6xl mb-4 animate-bounce">
                {isFolder ? "📁" : "📄"}
              </div>
              <h2 className="text-xl font-semibold text-gray-800 mb-2">
                {isFolder ? "Select a Folder" : "Select Files"}
              </h2>
              <p className="text-gray-600 text-sm text-center max-w-md">
                {isFolder
                  ? "Choose a folder containing files with roll numbers and names"
                  : "Choose multiple files with roll numbers and names"}
              </p>
            </div>

            {isFolder ? (
              <input
                ref={folderInputRef}
                type="file"
                webkitdirectory=""
                directory=""
                multiple
                onChange={handleFileChange}
                className="hidden"
                id="folder-input"
              />
            ) : (
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileChange}
                className="hidden"
                id="file-input"
              />
            )}

            <label
              htmlFor={isFolder ? "folder-input" : "file-input"}
              className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 cursor-pointer font-semibold text-lg flex items-center gap-3"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Processing...
                </>
              ) : (
                <>
                  {isFolder ? "📁" : "📤"}
                  {isFolder ? "Browse Folder" : "Browse Files"}
                </>
              )}
            </label>
          </div>
        </div>

        {/* Table Preview */}
        {students.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
              📊 Extracted Data Preview
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse bg-white rounded-lg overflow-hidden shadow-sm">
                <thead>
                  <tr className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                    <th className="border border-gray-300 px-6 py-4 text-left font-semibold">
                      Roll Number
                    </th>
                    <th className="border border-gray-300 px-6 py-4 text-left font-semibold">
                      Student Name
                    </th>
                    <th className="border border-gray-300 px-6 py-4 text-left font-semibold">
                      File Name
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, idx) => (
                    <tr
                      key={idx}
                      className={`transition-colors hover:bg-purple-50 ${
                        idx % 2 === 0 ? "bg-gray-50" : "bg-white"
                      }`}
                    >
                      <td className="border border-gray-300 px-6 py-4 font-medium text-gray-900">
                        {s.roll}
                      </td>
                      <td className="border border-gray-300 px-6 py-4 text-gray-800">
                        {s.name}
                      </td>
                      <td className="border border-gray-300 px-6 py-4 text-gray-600 text-sm">
                        {s.fileName}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 text-center text-gray-600">
              <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                Total: {students.length} student
                {students.length !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        )}

        {/* Download Button */}
        <div className="text-center">
          <button
            onClick={exportToExcel}
            disabled={students.length === 0}
            className="bg-gradient-to-r from-green-500 to-blue-600 text-white px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none font-semibold text-lg flex items-center gap-3 mx-auto"
          >
            <span className="text-2xl">📥</span>
            Download Excel File
          </button>
          {students.length === 0 && (
            <p className="text-gray-500 mt-3 text-sm">
              Select files or folder to enable download
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
