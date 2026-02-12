import React from 'react';
import logo from "../assets/logo.png";
import './DocumentHeader.css'; 

/**
 * Reusable Header Component for all INSA documents.
 * @param {object} props - Properties passed to the component
 * @param {string} props.docTitle - The main title of the document (e.g., "DOCUMENT CREATION FORM")
 * @param {string} props.docNo - The unique document number (e.g., "OF/DG/001")
 * @param {string} props.issueNo - The current issue number (e.g., "1")
 * @param {string} props.pageInfo - The page information (e.g., "Page 1 of 1")
 */
const DocumentHeader = ({ docTitle, docNo, issueNo, pageInfo }) => {
  return (
    <div className="insa-document-header">
      
      {/* Logo Section */}
      <div className="insa-logo-container">
        <img src={logo} alt="Information Network Security Administration Logo" className="insa-main-logo" />
      </div>
      
      {/* Info Grid Section */}
      <div className="insa-info-grid">

        {/* First Row - Company Name and Document No */}
        <div className="insa-grid-row insa-row-company-doc">
          <div className="insa-cell insa-company-details">
            <span className="insa-label">Company Name:</span>
            <p className="insa-company-name-amharic">የኢንፎርሜሽን ኔትወርክ ደህንነት አስተዳደር</p>
            <p className="insa-company-name-english">INFORMATION NETWORK SECURITY ADMINISTRATION</p>
          </div>
          <div className="insa-cell insa-document-number">
            <span className="insa-label">Document No.:</span>
            <span className="insa-value">{docNo}</span>
          </div>
        </div>
        
        {/* Second Row - Title and Issue/Page Info */}
        <div className="insa-grid-row insa-row-title-info">
          <div className="insa-cell insa-document-title">
            <span className="insa-label">Title:</span>
            <span className="insa-value">{docTitle}</span>
          </div>
          <div className="insa-cell insa-issue-page-wrapper">
            <div className="insa-issue-details">
              <span className="insa-label">Issue No.:</span>
              <span className="insa-value">{issueNo}</span>
            </div>
            <div className="insa-page-details">
              <span className="insa-label">Page No.:</span>
              <span className="insa-value">{pageInfo}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentHeader;