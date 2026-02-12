export const DOC_CREATION = {
  formId: 'DOC_CREATION',
  formName: 'Document Creation Form',
  formType: 'document',
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields (simple array)
    requiredFields: [
      'docTitle', 'docNo', 'issueNo', 'affectedProcesses', 
      'processOwner', 'justification', 'reqName', 'reqSignature', 'reqDate'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one document type must be selected
        validate: (formData) => {
          return formData.new_doc === "✓" || 
                 formData.doc_change === "✓" || 
                 formData.ext_doc === "✓";
        },
        message: "❌ Please select at least one document type (New Document, Document Change, or External Document)"
      },
      {
        // Rule 2: Document number format
        field: 'docNo',
        validate: (value) => {
          if (!value) return true; // Required check is separate
          return /^[A-Za-z0-9/.-]+$/.test(value);
        },
        message: "❌ Document number can only contain letters, numbers, /, ., and -"
      },
      {
        // Rule 3: Issue number must be numeric
        field: 'issueNo',
        validate: (value) => {
          if (!value) return true;
          return /^[0-9]+$/.test(value);
        },
        message: "❌ Issue number must contain only numbers"
      },
      {
        // Rule 4: Process owner name validation
        field: 'processOwner',
        validate: (value) => {
          if (!value) return true;
          return value.trim().length >= 2;
        },
        message: "❌ Process owner name must be at least 2 characters"
      }
    ],
    
    // 3. Field-specific validators (optional - for complex forms)
    fieldValidators: {
      docTitle: [
        {
          validate: (value) => value && value.trim().length >= 3,
          message: "❌ Document title must be at least 3 characters"
        },
        {
          validate: (value) => value && value.trim().length <= 200,
          message: "❌ Document title cannot exceed 200 characters"
        }
      ],
      affectedProcesses: [
        {
          validate: (value) => value && value.trim().length >= 10,
          message: "❌ Please provide a more detailed description (at least 10 characters)"
        },
        {
          validate: (value) => value && value.trim().length <= 500,
          message: "❌ Description cannot exceed 500 characters"
        }
      ]
    }
  },
  
  // Existing sections array
  sections: [
    {
      rows: [
        { type: "instruction", label: "Please identify the type of request by ☑ Mark" }, 
        {
          type: "marker-group",
          options: [
            { label: "New document:", name: "new_doc" }, 
            { label: "Document Change:", name: "doc_change" }, 
            { label: "External document:", name: "ext_doc" }
          ]
        },
        {
          type: "grid-row",
          cells: [
            { label: "For new document:", type: "label-only" },
            { label: "Doc. Title:", name: "docTitle", type: "text", placeholder: "Enter title for new document" },
            { label: "Doc. No.:", name: "docNo", type: "text", placeholder: "Enter document number for new document" },
            { label: "Issue No.:", name: "issueNo", type: "text", placeholder: "Enter issue number for new document" }
          ]
        },
        { 
          label: "1. Affected Process(es):", 
          name: "affectedProcesses", 
          type: "textarea", 
          placeholder:  "e.g., Quality Control, Manufacturing"
        },
        { 
          label: "2. Process owner:", 
          name: "processOwner", 
          type: "text", 
          placeholder:  "Enter process owner name" 
        },
        { 
          label: "3. Justification for the request:", 
          name: "justification", 
          type: "textarea", 
          placeholder: "Explain why this document is needed..." 
        },
        { 
          label: "4. Enclosure (Title and No. of pages):", 
          name: "enclosure", 
          type: "text", 
          placeholder: "e.g., Appendix A (5 pages)" 
        },
        {
          type: "footer-row",
          cells: [
            { label: "Name:", name: "reqName", type: "text", placeholder: "your name" },
            { label: "Signature:", name: "reqSignature", type: "text", placeholder: "Your signature/initials" }, 
            { label: "Date:", name: "reqDate", type: "date", placeholder: "" } 
          ]
        }
      ]
    }
  ]
};