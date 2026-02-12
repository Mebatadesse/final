export const MASTER_LIST_DOC = {
  formId: 'MASTER_LIST_DOC',
  formName: 'Approved Document Register',
  formType: 'document-register',
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'approvedDocs'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one document must be registered
        validate: (formData) => {
          const docs = formData.approvedDocs;
          if (!docs || !Array.isArray(docs)) return false;
          
          return docs.some(doc => 
            doc && typeof doc === 'object' && 
            (doc.documentTitle || doc.documentNumber || doc.issueNumber || 
             doc.directorate || doc.type || doc.remark)
          );
        },
        message: "❌ At least one document must be registered in the Approved Document Register"
      },
      {
        // Rule 2: Validate each document entry that has data
        validate: (formData) => {
          const docs = formData.approvedDocs;
          if (!docs || !Array.isArray(docs)) return true;
          
          return docs.every((doc, index) => {
            if (!doc || typeof doc !== 'object') return true;
            
            // Check if this document has any data
            const hasData = Object.values(doc).some(value => 
              value !== null && value !== undefined && value.toString().trim() !== ''
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty document entries
            const requiredFields = ['documentTitle', 'documentNumber', 'directorate'];
            
            return requiredFields.every(field => {
              const fieldValue = doc[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const docs = formData.approvedDocs;
          if (!docs || !Array.isArray(docs)) return "❌ Approved documents data is invalid";
          
          const incompleteEntries = [];
          
          docs.forEach((doc, index) => {
            if (!doc || typeof doc !== 'object') return;
            
            // Check if document has any data
            const hasData = Object.values(doc).some(value => 
              value !== null && value !== undefined && value.toString().trim() !== ''
            );
            
            if (!hasData) return; // Skip empty entries
            
            // Check required fields
            const requiredFields = [
              { key: 'documentTitle', label: 'Document Title' },
              { key: 'documentNumber', label: 'Document Number' },
              { key: 'directorate', label: 'Directorate' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = doc[field.key];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteEntries.push(`Document ${index + 1}: Missing ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteEntries.length === 0) return "❌ Document entry validation failed";
          
          return `❌ Incomplete document entries:\n${incompleteEntries.map(entry => `• ${entry}`).join('\n')}`;
        }
      },
      {
        // Rule 3: Validate document number format
        validate: (formData) => {
          const docs = formData.approvedDocs;
          if (!docs || !Array.isArray(docs)) return true;
          
          return docs.every(doc => {
            if (!doc || typeof doc !== 'object') return true;
            
            const docNumber = doc.documentNumber;
            if (!docNumber || typeof docNumber !== 'string') return true;
            
            // Document number should match pattern like "DOC/2024/001" or similar
            const trimmed = docNumber.trim();
            if (trimmed === '') return true;
            
            // Accept alphanumeric with slashes, dashes, dots, underscores
            return /^[A-Za-z0-9./_-]+$/.test(trimmed);
          });
        },
        message: (formData) => {
          const docs = formData.approvedDocs;
          if (!docs || !Array.isArray(docs)) return "❌ Document number validation error";
          
          const invalidNumbers = [];
          
          docs.forEach((doc, index) => {
            if (!doc || typeof doc !== 'object') return;
            
            const docNumber = doc.documentNumber;
            if (!docNumber || typeof docNumber !== 'string') return;
            
            const trimmed = docNumber.trim();
            if (trimmed === '') return;
            
            if (!/^[A-Za-z0-9./_-]+$/.test(trimmed)) {
              invalidNumbers.push(`Document ${index + 1}: Invalid format "${docNumber}" (letters, numbers, ., /, -, _ only)`);
            }
          });
          
          if (invalidNumbers.length === 0) return "❌ Invalid document numbers";
          
          return `❌ Invalid document numbers:\n${invalidNumbers.map(num => `• ${num}`).join('\n')}`;
        }
      },
      {
        // Rule 4: Validate document numbers are unique
        validate: (formData) => {
          const docs = formData.approvedDocs;
          if (!docs || !Array.isArray(docs)) return true;
          
          const docNumbers = docs
            .filter(doc => doc && doc.documentNumber)
            .map(doc => doc.documentNumber.trim().toUpperCase());
          
          const uniqueNumbers = new Set(docNumbers);
          return uniqueNumbers.size === docNumbers.length;
        },
        message: (formData) => {
          const docs = formData.approvedDocs;
          if (!docs || !Array.isArray(docs)) return "❌ Document number uniqueness error";
          
          const duplicates = [];
          const seen = new Set();
          
          docs.forEach((doc, index) => {
            if (!doc || !doc.documentNumber) return;
            
            const docNumber = doc.documentNumber.trim().toUpperCase();
            if (docNumber === '') return;
            
            if (seen.has(docNumber)) {
              duplicates.push(`Document ${index + 1}: Duplicate document number "${doc.documentNumber}"`);
            } else {
              seen.add(docNumber);
            }
          });
          
          if (duplicates.length === 0) return "❌ Duplicate document numbers";
          
          return `❌ Duplicate document numbers:\n${duplicates.map(dup => `• ${dup}`).join('\n')}`;
        }
      },
      {
        // Rule 5: Validate issue number format
        validate: (formData) => {
          const docs = formData.approvedDocs;
          if (!docs || !Array.isArray(docs)) return true;
          
          return docs.every(doc => {
            if (!doc || typeof doc !== 'object') return true;
            
            const issueNumber = doc.issueNumber;
            if (!issueNumber || typeof issueNumber !== 'string') return true;
            
            const trimmed = issueNumber.trim();
            if (trimmed === '') return true;
            
            // Issue number should be numeric or alphanumeric
            return /^[A-Za-z0-9.-]+$/.test(trimmed);
          });
        },
        message: (formData) => {
          const docs = formData.approvedDocs;
          if (!docs || !Array.isArray(docs)) return "❌ Issue number validation error";
          
          const invalidIssues = [];
          
          docs.forEach((doc, index) => {
            if (!doc || typeof doc !== 'object') return;
            
            const issueNumber = doc.issueNumber;
            if (!issueNumber || typeof issueNumber !== 'string') return;
            
            const trimmed = issueNumber.trim();
            if (trimmed === '') return;
            
            if (!/^[A-Za-z0-9.-]+$/.test(trimmed)) {
              invalidIssues.push(`Document ${index + 1}: Invalid issue number "${issueNumber}" (letters, numbers, ., - only)`);
            }
          });
          
          if (invalidIssues.length === 0) return "❌ Invalid issue numbers";
          
          return `❌ Invalid issue numbers:\n${invalidIssues.map(issue => `• ${issue}`).join('\n')}`;
        }
      },
      {
        // Rule 6: Validate document type is from allowed list
        validate: (formData) => {
          const docs = formData.approvedDocs;
          if (!docs || !Array.isArray(docs)) return true;
          
          const allowedTypes = [
            'Policy', 'Procedure', 'Guideline', 'Manual', 'Form', 'Template',
            'Report', 'Standard', 'Specification', 'Memo', 'Circular'
          ];
          
          return docs.every(doc => {
            if (!doc || typeof doc !== 'object') return true;
            
            const docType = doc.type;
            if (!docType || typeof docType !== 'string') return true;
            
            const trimmed = docType.trim();
            if (trimmed === '') return true;
            
            return allowedTypes.some(allowedType => 
              trimmed.toLowerCase() === allowedType.toLowerCase()
            );
          });
        },
        message: (formData) => {
          const docs = formData.approvedDocs;
          if (!docs || !Array.isArray(docs)) return "❌ Document type validation error";
          
          const allowedTypes = [
            'Policy', 'Procedure', 'Guideline', 'Manual', 'Form', 'Template',
            'Report', 'Standard', 'Specification', 'Memo', 'Circular'
          ];
          
          const invalidTypes = [];
          
          docs.forEach((doc, index) => {
            if (!doc || typeof doc !== 'object') return;
            
            const docType = doc.type;
            if (!docType || typeof docType !== 'string') return;
            
            const trimmed = docType.trim();
            if (trimmed === '') return;
            
            const isValid = allowedTypes.some(allowedType => 
              trimmed.toLowerCase() === allowedType.toLowerCase()
            );
            
            if (!isValid) {
              invalidTypes.push(`Document ${index + 1}: Invalid type "${docType}" (valid: ${allowedTypes.join(', ')})`);
            }
          });
          
          if (invalidTypes.length === 0) return "❌ Invalid document types";
          
          return `❌ Invalid document types:\n${invalidTypes.map(type => `• ${type}`).join('\n')}`;
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      approvedDocs: [
        {
          // Validate maximum entries
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 100;
          },
          message: (value, formData) => {
            if (value && value.length > 100) {
              return `❌ Maximum 100 documents allowed in register (current: ${value.length})`;
            }
            return "❌ Too many documents in register";
          }
        },
        {
          // Validate document title length
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(doc => {
              if (!doc || !doc.documentTitle || typeof doc.documentTitle !== 'string') return true;
              return doc.documentTitle.trim().length <= 200;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Document title length validation error";
            
            const longTitles = [];
            
            value.forEach((doc, index) => {
              if (doc && doc.documentTitle && doc.documentTitle.trim().length > 200) {
                longTitles.push(`Document ${index + 1}: ${doc.documentTitle.trim().length} characters (max: 200)`);
              }
            });
            
            if (longTitles.length === 0) return "❌ Document title length validation failed";
            
            return `❌ Document titles too long:\n${longTitles.map(title => `• ${title}`).join('\n')}`;
          }
        },
        {
          // Validate directorate names
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(doc => {
              if (!doc || !doc.directorate || typeof doc.directorate !== 'string') return true;
              
              const directorate = doc.directorate.trim();
              if (directorate === '') return true;
              
              // Directorate should have reasonable content
              return directorate.length >= 2 && directorate.length <= 100;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Directorate validation error";
            
            const invalidDirectorates = [];
            
            value.forEach((doc, index) => {
              if (!doc || !doc.directorate || typeof doc.directorate !== 'string') return;
              
              const directorate = doc.directorate.trim();
              if (directorate === '') return;
              
              if (directorate.length < 2) {
                invalidDirectorates.push(`Document ${index + 1}: Directorate must be at least 2 characters`);
              } else if (directorate.length > 100) {
                invalidDirectorates.push(`Document ${index + 1}: Directorate cannot exceed 100 characters (current: ${directorate.length})`);
              }
            });
            
            if (invalidDirectorates.length === 0) return "❌ Directorate validation failed";
            
            return `❌ Invalid directorates:\n${invalidDirectorates.map(dir => `• ${dir}`).join('\n')}`;
          }
        },
        {
          // Validate remark length
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(doc => {
              if (!doc || !doc.remark || typeof doc.remark !== 'string') return true;
              return doc.remark.trim().length <= 500;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Remark length validation error";
            
            const longRemarks = [];
            
            value.forEach((doc, index) => {
              if (doc && doc.remark && doc.remark.trim().length > 500) {
                longRemarks.push(`Document ${index + 1}: ${doc.remark.trim().length} characters (max: 500)`);
              }
            });
            
            if (longRemarks.length === 0) return "❌ Remark length validation failed";
            
            return `❌ Remarks too long:\n${longRemarks.map(remark => `• ${remark}`).join('\n')}`;
          }
        }
      ]
    }
  },
  
  // Existing sections array
  sections: [
    {
      rows: [
        {
          type: "doc-register-table",
          name: "approvedDocs",
          headers: [
            "S. N", 
            "Document Title", 
            "Document Number", 
            "Issue Number", 
            "Directorate", 
            "Type", 
            "Remark"
          ]
        }
      ]
    }
  ]
};