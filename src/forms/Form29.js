export const DOC_RELEASE = {
  formId: "FORM_29",
  formName: "Document Release and Obsolete Return Form",
  formType: "document-release",
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'approverName',
      'approverSig',
      'approverDate'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one document must be acknowledged for release OR one obsolete document to return
        validate: (formData) => {
          const acknowledgedDocs = formData.acknowledgedDocs;
          const obsoleteDocs = formData.obsoleteDocs;
          
          const hasAcknowledgedDocs = acknowledgedDocs && Array.isArray(acknowledgedDocs) && 
            acknowledgedDocs.some(doc => doc && typeof doc === 'object' && 
            (doc.documentTitle || doc.documentNumber));
            
          const hasObsoleteDocs = obsoleteDocs && Array.isArray(obsoleteDocs) && 
            obsoleteDocs.some(doc => doc && typeof doc === 'object' && 
            (doc.documentTitle || doc.documentNumber));
            
          return hasAcknowledgedDocs || hasObsoleteDocs;
        },
        message: "❌ At least one document must be acknowledged for release OR one obsolete document to return"
      },
      {
        // Rule 2: Validate acknowledged documents that have data
        validate: (formData) => {
          const acknowledgedDocs = formData.acknowledgedDocs;
          if (!acknowledgedDocs || !Array.isArray(acknowledgedDocs)) return true;
          
          return acknowledgedDocs.every((doc, index) => {
            if (!doc || typeof doc !== 'object') return true;
            
            // Check if this entry has any data
            const hasData = Object.values(doc).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty acknowledged documents
            const requiredFields = ['documentTitle', 'documentNumber', 'issueNumber', 'numberOfCopies'];
            
            return requiredFields.every(field => {
              const fieldValue = doc[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const acknowledgedDocs = formData.acknowledgedDocs;
          if (!acknowledgedDocs || !Array.isArray(acknowledgedDocs)) return "❌ Acknowledged documents data is invalid";
          
          const incompleteEntries = [];
          
          acknowledgedDocs.forEach((doc, index) => {
            if (!doc || typeof doc !== 'object') return;
            
            // Check if entry has any data
            const hasData = Object.values(doc).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return; // Skip empty entries
            
            // Check required fields
            const requiredFields = [
              { key: 'documentTitle', label: 'Document Title' },
              { key: 'documentNumber', label: 'Document Number' },
              { key: 'issueNumber', label: 'Issue Number' },
              { key: 'numberOfCopies', label: 'Number of Copies' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = doc[field.key];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteEntries.push(`Acknowledged Document ${index + 1}: Missing ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteEntries.length === 0) return "❌ Acknowledged document validation failed";
          
          return `❌ Incomplete acknowledged documents:\n${incompleteEntries.map(entry => `• ${entry}`).join('\n')}`;
        }
      },
      {
        // Rule 3: Validate obsolete documents that have data
        validate: (formData) => {
          const obsoleteDocs = formData.obsoleteDocs;
          if (!obsoleteDocs || !Array.isArray(obsoleteDocs)) return true;
          
          return obsoleteDocs.every((doc, index) => {
            if (!doc || typeof doc !== 'object') return true;
            
            // Check if this entry has any data
            const hasData = Object.values(doc).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty obsolete documents
            const requiredFields = ['documentTitle', 'documentNumber', 'issueNumber', 
                                   'numberOfCopies', 'documentHolder'];
            
            return requiredFields.every(field => {
              const fieldValue = doc[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const obsoleteDocs = formData.obsoleteDocs;
          if (!obsoleteDocs || !Array.isArray(obsoleteDocs)) return "❌ Obsolete documents data is invalid";
          
          const incompleteEntries = [];
          
          obsoleteDocs.forEach((doc, index) => {
            if (!doc || typeof doc !== 'object') return;
            
            // Check if entry has any data
            const hasData = Object.values(doc).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return; // Skip empty entries
            
            // Check required fields
            const requiredFields = [
              { key: 'documentTitle', label: 'Document Title' },
              { key: 'documentNumber', label: 'Document Number' },
              { key: 'issueNumber', label: 'Issue Number' },
              { key: 'numberOfCopies', label: 'Number of Copies' },
              { key: 'documentHolder', label: 'Document Holder' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = doc[field.key];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteEntries.push(`Obsolete Document ${index + 1}: Missing ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteEntries.length === 0) return "❌ Obsolete document validation failed";
          
          return `❌ Incomplete obsolete documents:\n${incompleteEntries.map(entry => `• ${entry}`).join('\n')}`;
        }
      },
      {
        // Rule 4: Validate approver date is not in the future
        validate: (formData) => {
          const approverDate = formData.approverDate;
          if (!approverDate) return true;
          
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          const date = new Date(approverDate);
          return !isNaN(date.getTime()) && date <= today;
        },
        message: (formData) => {
          const approverDate = formData.approverDate;
          
          if (!approverDate) return "❌ Approval date is required";
          
          const date = new Date(approverDate);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          if (isNaN(date.getTime())) {
            return `❌ Invalid date format: "${approverDate}". Use YYYY-MM-DD format`;
          }
          
          if (date > today) {
            return "❌ Approval date cannot be in the future";
          }
          
          return "❌ Approval date validation failed";
        }
      },
      {
        // Rule 5: Validate document number formats
        validate: (formData) => {
          const validateDocNumbers = (docs) => {
            if (!docs || !Array.isArray(docs)) return true;
            
            return docs.every(doc => {
              if (!doc || !doc.documentNumber || typeof doc.documentNumber !== 'string') return true;
              
              const docNumber = doc.documentNumber.trim();
              if (docNumber === '') return true;
              
              // Document number format: DOC/2024/001 or similar
              return /^[A-Za-z]{2,6}\/[0-9]{4}\/[0-9]{3,4}$/.test(docNumber) || 
                     /^[A-Za-z0-9./-]{3,20}$/.test(docNumber);
            });
          };
          
          return validateDocNumbers(formData.acknowledgedDocs) && 
                 validateDocNumbers(formData.obsoleteDocs);
        },
        message: (formData) => {
          const validateAndCollectErrors = (docs, type) => {
            if (!docs || !Array.isArray(docs)) return [];
            
            const errors = [];
            
            docs.forEach((doc, index) => {
              if (!doc || !doc.documentNumber || typeof doc.documentNumber !== 'string') return;
              
              const docNumber = doc.documentNumber.trim();
              if (docNumber === '') return;
              
              if (!/^[A-Za-z]{2,6}\/[0-9]{4}\/[0-9]{3,4}$/.test(docNumber) && 
                  !/^[A-Za-z0-9./-]{3,20}$/.test(docNumber)) {
                errors.push(`${type} Document ${index + 1}: Invalid document number "${docNumber}" (valid: DOC/2024/001 or alphanumeric with ./-)`);
              }
            });
            
            return errors;
          };
          
          const acknowledgedErrors = validateAndCollectErrors(formData.acknowledgedDocs, 'Acknowledged');
          const obsoleteErrors = validateAndCollectErrors(formData.obsoleteDocs, 'Obsolete');
          const allErrors = [...acknowledgedErrors, ...obsoleteErrors];
          
          if (allErrors.length === 0) return "❌ Document number validation failed";
          
          return `❌ Invalid document numbers:\n${allErrors.map(error => `• ${error}`).join('\n')}`;
        }
      },
      {
        // Rule 6: Validate issue number format
        validate: (formData) => {
          const validateIssueNumbers = (docs) => {
            if (!docs || !Array.isArray(docs)) return true;
            
            return docs.every(doc => {
              if (!doc || !doc.issueNumber || typeof doc.issueNumber !== 'string') return true;
              
              const issueNum = doc.issueNumber.trim();
              if (issueNum === '') return true;
              
              // Issue number: usually numeric or with revision letter
              return /^[0-9]{1,3}$/.test(issueNum) || /^[0-9]{1,3}[A-Za-z]{0,2}$/.test(issueNum);
            });
          };
          
          return validateIssueNumbers(formData.acknowledgedDocs) && 
                 validateIssueNumbers(formData.obsoleteDocs);
        },
        message: (formData) => {
          const validateAndCollectErrors = (docs, type) => {
            if (!docs || !Array.isArray(docs)) return [];
            
            const errors = [];
            
            docs.forEach((doc, index) => {
              if (!doc || !doc.issueNumber || typeof doc.issueNumber !== 'string') return;
              
              const issueNum = doc.issueNumber.trim();
              if (issueNum === '') return;
              
              if (!/^[0-9]{1,3}$/.test(issueNum) && !/^[0-9]{1,3}[A-Za-z]{0,2}$/.test(issueNum)) {
                errors.push(`${type} Document ${index + 1}: Invalid issue number "${issueNum}" (valid: 1, 2A, 3B, etc.)`);
              }
            });
            
            return errors;
          };
          
          const acknowledgedErrors = validateAndCollectErrors(formData.acknowledgedDocs, 'Acknowledged');
          const obsoleteErrors = validateAndCollectErrors(formData.obsoleteDocs, 'Obsolete');
          const allErrors = [...acknowledgedErrors, ...obsoleteErrors];
          
          if (allErrors.length === 0) return "❌ Issue number validation failed";
          
          return `❌ Invalid issue numbers:\n${allErrors.map(error => `• ${error}`).join('\n')}`;
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      approverName: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const trimmed = value.trim();
            return trimmed.length >= 2 && trimmed.length <= 100;
          },
          message: (value) => {
            if (!value) return "❌ Approver name is required";
            
            const trimmed = value.trim();
            if (trimmed.length < 2) {
              return "❌ Approver name must be at least 2 characters";
            }
            
            if (trimmed.length > 100) {
              return `❌ Approver name cannot exceed 100 characters (current: ${trimmed.length})`;
            }
            
            return "❌ Approver name validation failed";
          }
        }
      ],
      approverSig: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const trimmed = value.trim();
            return trimmed.length >= 2 && trimmed.length <= 100;
          },
          message: (value) => {
            if (!value) return "❌ Signature is required";
            
            const trimmed = value.trim();
            if (trimmed.length < 2) {
              return "❌ Signature must be at least 2 characters";
            }
            
            if (trimmed.length > 100) {
              return `❌ Signature cannot exceed 100 characters (current: ${trimmed.length})`;
            }
            
            return "❌ Signature validation failed";
          }
        }
      ],
      approverDate: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const date = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            return !isNaN(date.getTime()) && date <= today;
          },
          message: (value) => {
            if (!value) return "❌ Approval date is required";
            
            const date = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (isNaN(date.getTime())) {
              return `❌ Invalid date format: "${value}". Use YYYY-MM-DD format`;
            }
            
            if (date > today) {
              return "❌ Approval date cannot be in the future";
            }
            
            return "❌ Approval date validation failed";
          }
        }
      ],
      acknowledgedDocs: [
        {
          // Validate maximum entries
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 50;
          },
          message: (value) => {
            if (value && value.length > 50) {
              return `❌ Maximum 50 acknowledged documents allowed (current: ${value.length})`;
            }
            return "❌ Too many acknowledged document entries";
          }
        },
        {
          // Validate document title format
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(doc => {
              if (!doc || !doc.documentTitle || typeof doc.documentTitle !== 'string') return true;
              
              const title = doc.documentTitle.trim();
              if (title === '') return true;
              
              return title.length >= 5 && title.length <= 200;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Document title validation error";
            
            const invalidTitles = [];
            
            value.forEach((doc, index) => {
              if (!doc || !doc.documentTitle || typeof doc.documentTitle !== 'string') return;
              
              const title = doc.documentTitle.trim();
              if (title === '') return;
              
              if (title.length < 5) {
                invalidTitles.push(`Acknowledged Document ${index + 1}: Title must be at least 5 characters`);
              } else if (title.length > 200) {
                invalidTitles.push(`Acknowledged Document ${index + 1}: Title cannot exceed 200 characters (current: ${title.length})`);
              }
            });
            
            if (invalidTitles.length === 0) return "❌ Document title validation failed";
            
            return `❌ Invalid document titles:\n${invalidTitles.map(title => `• ${title}`).join('\n')}`;
          }
        },
        {
          // Validate number of copies format
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(doc => {
              if (!doc || !doc.numberOfCopies || typeof doc.numberOfCopies !== 'string') return true;
              
              const copies = doc.numberOfCopies.trim();
              if (copies === '') return true;
              
              const copiesNum = parseInt(copies);
              return !isNaN(copiesNum) && copiesNum > 0 && copiesNum <= 1000;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Number of copies validation error";
            
            const invalidCopies = [];
            
            value.forEach((doc, index) => {
              if (!doc || !doc.numberOfCopies || typeof doc.numberOfCopies !== 'string') return;
              
              const copies = doc.numberOfCopies.trim();
              if (copies === '') return;
              
              const copiesNum = parseInt(copies);
              if (isNaN(copiesNum)) {
                invalidCopies.push(`Acknowledged Document ${index + 1}: Number of copies must be a valid number: "${copies}"`);
              } else if (copiesNum <= 0) {
                invalidCopies.push(`Acknowledged Document ${index + 1}: Number of copies must be greater than 0: "${copies}"`);
              } else if (copiesNum > 1000) {
                invalidCopies.push(`Acknowledged Document ${index + 1}: Number of copies cannot exceed 1000: "${copies}"`);
              }
            });
            
            if (invalidCopies.length === 0) return "❌ Number of copies validation failed";
            
            return `❌ Invalid number of copies:\n${invalidCopies.map(copies => `• ${copies}`).join('\n')}`;
          }
        }
      ],
      obsoleteDocs: [
        {
          // Validate maximum entries
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 50;
          },
          message: (value) => {
            if (value && value.length > 50) {
              return `❌ Maximum 50 obsolete documents allowed (current: ${value.length})`;
            }
            return "❌ Too many obsolete document entries";
          }
        },
        {
          // Validate document holder format
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(doc => {
              if (!doc || !doc.documentHolder || typeof doc.documentHolder !== 'string') return true;
              
              const holder = doc.documentHolder.trim();
              if (holder === '') return true;
              
              return holder.length >= 2 && holder.length <= 100;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Document holder validation error";
            
            const invalidHolders = [];
            
            value.forEach((doc, index) => {
              if (!doc || !doc.documentHolder || typeof doc.documentHolder !== 'string') return;
              
              const holder = doc.documentHolder.trim();
              if (holder === '') return;
              
              if (holder.length < 2) {
                invalidHolders.push(`Obsolete Document ${index + 1}: Document holder must be at least 2 characters`);
              } else if (holder.length > 100) {
                invalidHolders.push(`Obsolete Document ${index + 1}: Document holder cannot exceed 100 characters (current: ${holder.length})`);
              }
            });
            
            if (invalidHolders.length === 0) return "❌ Document holder validation failed";
            
            return `❌ Invalid document holders:\n${invalidHolders.map(holder => `• ${holder}`).join('\n')}`;
          }
        },
        {
          // Validate number of copies format for obsolete docs
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(doc => {
              if (!doc || !doc.numberOfCopies || typeof doc.numberOfCopies !== 'string') return true;
              
              const copies = doc.numberOfCopies.trim();
              if (copies === '') return true;
              
              const copiesNum = parseInt(copies);
              return !isNaN(copiesNum) && copiesNum > 0 && copiesNum <= 1000;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Number of copies validation error";
            
            const invalidCopies = [];
            
            value.forEach((doc, index) => {
              if (!doc || !doc.numberOfCopies || typeof doc.numberOfCopies !== 'string') return;
              
              const copies = doc.numberOfCopies.trim();
              if (copies === '') return;
              
              const copiesNum = parseInt(copies);
              if (isNaN(copiesNum)) {
                invalidCopies.push(`Obsolete Document ${index + 1}: Number of copies must be a valid number: "${copies}"`);
              } else if (copiesNum <= 0) {
                invalidCopies.push(`Obsolete Document ${index + 1}: Number of copies must be greater than 0: "${copies}"`);
              } else if (copiesNum > 1000) {
                invalidCopies.push(`Obsolete Document ${index + 1}: Number of copies cannot exceed 1000: "${copies}"`);
              }
            });
            
            if (invalidCopies.length === 0) return "❌ Number of copies validation failed";
            
            return `❌ Invalid number of copies:\n${invalidCopies.map(copies => `• ${copies}`).join('\n')}`;
          }
        }
      ]
    }
  },
  
  sections: [
    {
      sectionTitle: "PART 1: TO BE COMPLETED BY THE QUALITY REPRESENTATIVE",
      rows: [
        {
          type: "instruction-box",
          label: "To:",
          text: "Please acknowledge the receipt of the following document(s) and return these Forms together with the obsolete documents listed below to the Quality Manager."
        },
        {
          type: "transmittal-table",
          name: "acknowledgedDocs",
          headers: ["Document Title", "Document Number", "Issue Number", "Number of copies"]
        },
        {
          type: "instruction-row-bold",
          label: "OBSOLETE DOCUMENTS TO BE RETURNED TO THE QUALITY MANAGER"
        },
        {
          type: "transmittal-table",
          name: "obsoleteDocs",
          headers: ["Document Title", "Document Number", "Issue Number", "Number of copies", "Document Holder"]
        },
        {
          type: "tripartite-footer",
          fields: [
            { label: "Name:", name: "approverName" },
            { label: "Signature:", name: "approverSig" },
            { label: "Date:", name: "approverDate", isDate: true }
          ]
        }
      ]
    }
  ]
};