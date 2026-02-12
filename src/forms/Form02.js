export const DOC_APPROVAL = {
  formId: 'DOC_APPROVAL',
  formName: 'Document Approval Request Form',
  formType: 'document-approval',
  
  // ✅ ADDED: Professional Validation Configuration
  validation: {
    // 1. Required Fields
    requiredFields: [
      'assignmentDate', 
      'reqName', 
      'reqSignature', 
      'reqDate'
    ],
    
    // 2. Custom Validation Rules
    customRules: [
      {
        // Rule 1: At least one document must be added to the table
        validate: (formData) => {
          const tableData = formData.approvalDocs || [];
          if (!Array.isArray(tableData)) return false;
          
          // Check if table has any actual data (not just placeholders)
          const hasData = tableData.some(row => 
            (row.docTitle && row.docTitle.trim() !== '') || 
            (row.docNo && row.docNo.trim() !== '')
          );
          
          // Also check if table exists (default has 3 empty rows)
          return tableData.length > 0 && hasData;
        },
        message: "❌ Please add at least one document to the approval list"
      },
      {
        // Rule 2: All documents in table should have titles
        field: 'approvalDocs',
        validate: (value, formData) => {
          const tableData = value || [];
          if (!Array.isArray(tableData)) return true;
          
          // Check each row that has a document number
          for (const row of tableData) {
            if (row.docNo && row.docNo.trim() !== '' && 
                (!row.docTitle || row.docTitle.trim() === '')) {
              return false;
            }
          }
          return true;
        },
        message: "❌ Documents with numbers must have titles"
      }
    ],
    
    // 3. Field-Specific Validators
    fieldValidators: {
      assignmentDate: [
        {
          validate: (value) => {
            if (!value) return true;
            const date = new Date(value);
            return date instanceof Date && !isNaN(date);
          },
          message: "❌ Please enter a valid date"
        },
        {
          validate: (value) => {
            if (!value) return true;
            const selectedDate = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            return selectedDate <= today;
          },
          message: "❌ Assignment date cannot be in the future"
        }
      ],
      
      reqName: [
        {
          validate: (value) => value && value.trim().length >= 2,
          message: "❌ Name must be at least 2 characters"
        },
        {
          validate: (value) => value && value.trim().length <= 100,
          message: "❌ Name cannot exceed 100 characters"
        }
      ],
      
      reqSignature: [
        {
          validate: (value) => value && value.trim().length >= 2,
          message: "❌ Signature must be at least 2 characters"
        }
      ],
      
      reqDate: [
        {
          validate: (value) => {
            if (!value) return true;
            const date = new Date(value);
            return date instanceof Date && !isNaN(date);
          },
          message: "❌ Please select a valid date"
        },
        {
          validate: (value, formData) => {
            if (!value || !formData.assignmentDate) return true;
            const reqDate = new Date(value);
            const assignmentDate = new Date(formData.assignmentDate);
            return reqDate >= assignmentDate;
          },
          message: "❌ Request date cannot be before assignment date"
        }
      ],
      
      // Table data validation
      approvalDocs: [
        {
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            // Validate each row's document number format
            for (const row of value) {
              if (row.docNo && row.docNo.trim() !== '') {
                // Check document number format
                const isValidFormat = /^[A-Za-z0-9-]+$/.test(row.docNo);
                if (!isValidFormat) return false;
                
                // Check document title if number exists
                if (!row.docTitle || row.docTitle.trim() === '') {
                  return false;
                }
              }
            }
            return true;
          },
          message: "❌ Document numbers must use letters, numbers, and hyphens only"
        }
      ]
    },
    
    // 4. Special Table Validation (Optional - for complex table validation)
    tableValidations: {
      approvalDocs: {
        minRows: 1,
        validateRow: (row, index) => {
          const errors = {};
          
          // If document number is provided, title is required
          if (row.docNo && row.docNo.trim() !== '' && 
              (!row.docTitle || row.docTitle.trim() === '')) {
            errors.title = `Document #${index + 1} requires a title`;
          }
          
          // Validate document number format
          if (row.docNo && row.docNo.trim() !== '') {
            const isValidFormat = /^[A-Za-z0-9-]+$/.test(row.docNo);
            if (!isValidFormat) {
              errors.number = `Document #${index + 1} has invalid number format`;
            }
          }
          
          return {
            isValid: Object.keys(errors).length === 0,
            errors
          };
        }
      }
    }
  },
  
  // Original form definition
  sections: [
    {
      rows: [
        { 
          type: "instruction-inline", 
          label: "In accordance with the previous assignment dated",
          name: "assignmentDate",
          placeholder: "e.g., 15/01/2024",
          suffix: ", I am submitting the following documents for your approval."
        },
        {
          type: "dynamic-table",
          name: "approvalDocs",
          headers: ["Document Title", "Document Number", ""],
          // These are now objects defining the placeholders for the initial rows
          rows: [
            { docTitlePlaceholder: "Document title 1", docNoPlaceholder: "DOC-001" },
            { docTitlePlaceholder: "Document title 2", docNoPlaceholder: "DOC-001" },
            { docTitlePlaceholder: "Document title 3", docNoPlaceholder: "DOC-001" }
          ],
          addButtonLabel: "+ Add Another Document"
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