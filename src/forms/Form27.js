export const DOC_DISTRIBUTION = {
  formId: "FORM_27",
  formName: "Document Distribution Log",
  formType: "document-distribution",
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'directorateName',
      'issuanceLog'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one document issuance entry must exist
        validate: (formData) => {
          const issuanceLog = formData.issuanceLog;
          if (!issuanceLog || !Array.isArray(issuanceLog)) return false;
          
          return issuanceLog.some(entry => 
            entry && typeof entry === 'object' && 
            (entry.documentTitle || entry.documentNumber || entry.issuedTo)
          );
        },
        message: "❌ At least one document issuance entry must be logged"
      },
      {
        // Rule 2: Validate each issuance entry that has data
        validate: (formData) => {
          const issuanceLog = formData.issuanceLog;
          if (!issuanceLog || !Array.isArray(issuanceLog)) return true;
          
          return issuanceLog.every((entry, index) => {
            if (!entry || typeof entry !== 'object') return true;
            
            // Check if this entry has any data
            const hasData = Object.values(entry).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty entries
            const requiredFields = ['documentTitle', 'documentNumber', 'issuedTo', 'issuedDate'];
            
            return requiredFields.every(field => {
              const fieldValue = entry[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const issuanceLog = formData.issuanceLog;
          if (!issuanceLog || !Array.isArray(issuanceLog)) return "❌ Issuance log data is invalid";
          
          const incompleteEntries = [];
          
          issuanceLog.forEach((entry, index) => {
            if (!entry || typeof entry !== 'object') return;
            
            // Check if entry has any data
            const hasData = Object.values(entry).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return; // Skip empty entries
            
            // Check required fields
            const requiredFields = [
              { key: 'documentTitle', label: 'Document Title' },
              { key: 'documentNumber', label: 'Document Number' },
              { key: 'issuedTo', label: 'Issued To' },
              { key: 'issuedDate', label: 'Issued Date' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = entry[field.key];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteEntries.push(`Entry ${index + 1}: Missing ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteEntries.length === 0) return "❌ Issuance entry validation failed";
          
          return `❌ Incomplete document issuance entries:\n${incompleteEntries.map(entry => `• ${entry}`).join('\n')}`;
        }
      },
      {
        // Rule 3: Validate date sequence (returned date cannot be before issued date)
        validate: (formData) => {
          const issuanceLog = formData.issuanceLog;
          if (!issuanceLog || !Array.isArray(issuanceLog)) return true;
          
          return issuanceLog.every(entry => {
            if (!entry || typeof entry !== 'object') return true;
            
            const issuedDateStr = entry.issuedDate;
            const returnedDateStr = entry.returnedDate;
            
            if (!issuedDateStr || !returnedDateStr) return true;
            
            const issuedDate = new Date(issuedDateStr);
            const returnedDate = new Date(returnedDateStr);
            
            if (isNaN(issuedDate.getTime()) || isNaN(returnedDate.getTime())) {
              return true; // Invalid dates will be caught by other validators
            }
            
            return returnedDate >= issuedDate;
          });
        },
        message: (formData) => {
          const issuanceLog = formData.issuanceLog;
          if (!issuanceLog || !Array.isArray(issuanceLog)) return "❌ Date sequence validation error";
          
          const dateErrors = [];
          
          issuanceLog.forEach((entry, index) => {
            if (!entry || typeof entry !== 'object') return;
            
            const issuedDateStr = entry.issuedDate;
            const returnedDateStr = entry.returnedDate;
            
            if (!issuedDateStr || !returnedDateStr) return;
            
            const issuedDate = new Date(issuedDateStr);
            const returnedDate = new Date(returnedDateStr);
            
            if (!isNaN(issuedDate.getTime()) && !isNaN(returnedDate.getTime())) {
              if (returnedDate < issuedDate) {
                dateErrors.push(
                  `Entry ${index + 1}: Returned date (${returnedDateStr}) cannot be before issued date (${issuedDateStr})`
                );
              }
            }
          });
          
          if (dateErrors.length === 0) return "❌ Date sequence validation failed";
          
          return `❌ Invalid date sequences:\n${dateErrors.map(error => `• ${error}`).join('\n')}`;
        }
      },
      {
        // Rule 4: Validate document number format
        validate: (formData) => {
          const issuanceLog = formData.issuanceLog;
          if (!issuanceLog || !Array.isArray(issuanceLog)) return true;
          
          return issuanceLog.every(entry => {
            if (!entry || !entry.documentNumber || typeof entry.documentNumber !== 'string') return true;
            
            const docNumber = entry.documentNumber.trim();
            if (docNumber === '') return true;
            
            // Document number format: DOC/2024/001 or similar
            return /^[A-Za-z]{2,6}\/[0-9]{4}\/[0-9]{3,4}$/.test(docNumber) || 
                   /^[A-Za-z0-9./-]{3,20}$/.test(docNumber);
          });
        },
        message: (formData) => {
          const issuanceLog = formData.issuanceLog;
          if (!issuanceLog || !Array.isArray(issuanceLog)) return "❌ Document number validation error";
          
          const invalidDocNumbers = [];
          
          issuanceLog.forEach((entry, index) => {
            if (!entry || !entry.documentNumber || typeof entry.documentNumber !== 'string') return;
            
            const docNumber = entry.documentNumber.trim();
            if (docNumber === '') return;
            
            if (!/^[A-Za-z]{2,6}\/[0-9]{4}\/[0-9]{3,4}$/.test(docNumber) && 
                !/^[A-Za-z0-9./-]{3,20}$/.test(docNumber)) {
              invalidDocNumbers.push(`Entry ${index + 1}: Invalid document number "${docNumber}" (valid: DOC/2024/001 or alphanumeric with ./-)`);
            }
          });
          
          if (invalidDocNumbers.length === 0) return "❌ Document number validation failed";
          
          return `❌ Invalid document numbers:\n${invalidDocNumbers.map(doc => `• ${doc}`).join('\n')}`;
        }
      },
      {
        // Rule 5: Validate copy number format
        validate: (formData) => {
          const issuanceLog = formData.issuanceLog;
          if (!issuanceLog || !Array.isArray(issuanceLog)) return true;
          
          return issuanceLog.every(entry => {
            if (!entry || !entry.copyNumber || typeof entry.copyNumber !== 'string') return true;
            
            const copyNum = entry.copyNumber.trim();
            if (copyNum === '') return true;
            
            // Copy number: usually numeric or with prefix
            return /^[A-Za-z]{0,3}[0-9]{1,4}$/.test(copyNum);
          });
        },
        message: (formData) => {
          const issuanceLog = formData.issuanceLog;
          if (!issuanceLog || !Array.isArray(issuanceLog)) return "❌ Copy number validation error";
          
          const invalidCopyNumbers = [];
          
          issuanceLog.forEach((entry, index) => {
            if (!entry || !entry.copyNumber || typeof entry.copyNumber !== 'string') return;
            
            const copyNum = entry.copyNumber.trim();
            if (copyNum === '') return;
            
            if (!/^[A-Za-z]{0,3}[0-9]{1,4}$/.test(copyNum)) {
              invalidCopyNumbers.push(`Entry ${index + 1}: Invalid copy number "${copyNum}" (valid: 001, C001, etc.)`);
            }
          });
          
          if (invalidCopyNumbers.length === 0) return "❌ Copy number validation failed";
          
          return `❌ Invalid copy numbers:\n${invalidCopyNumbers.map(copy => `• ${copy}`).join('\n')}`;
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      directorateName: [
        {
          validate: (value) => {
            return value && typeof value === 'string' && value.trim() !== '';
          },
          message: "❌ Directorate/Centre Name is required"
        },
        {
          validate: (value) => {
            if (!value) return false;
            
            const trimmed = value.trim();
            return trimmed.length >= 2 && trimmed.length <= 100;
          },
          message: (value) => {
            if (!value) return "❌ Directorate/Centre Name is required";
            
            const trimmed = value.trim();
            if (trimmed.length < 2) {
              return "❌ Directorate/Centre Name must be at least 2 characters";
            }
            
            if (trimmed.length > 100) {
              return `❌ Directorate/Centre Name cannot exceed 100 characters (current: ${trimmed.length})`;
            }
            
            return "❌ Directorate/Centre Name validation failed";
          }
        }
      ],
      issuanceLog: [
        {
          // Validate maximum entries
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 100;
          },
          message: (value) => {
            if (value && value.length > 100) {
              return `❌ Maximum 100 document issuance entries allowed (current: ${value.length})`;
            }
            return "❌ Too many issuance entries";
          }
        },
        {
          // Validate document title format
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.documentTitle || typeof entry.documentTitle !== 'string') return true;
              
              const title = entry.documentTitle.trim();
              if (title === '') return true;
              
              return title.length >= 5 && title.length <= 200 &&
                     /^[A-Za-z0-9\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F().,\-&:;'"]+$/i.test(title);
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Document title validation error";
            
            const invalidTitles = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.documentTitle || typeof entry.documentTitle !== 'string') return;
              
              const title = entry.documentTitle.trim();
              if (title === '') return;
              
              if (title.length < 5) {
                invalidTitles.push(`Entry ${index + 1}: Document title must be at least 5 characters`);
              } else if (title.length > 200) {
                invalidTitles.push(`Entry ${index + 1}: Document title cannot exceed 200 characters (current: ${title.length})`);
              } else if (!/^[A-Za-z0-9\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F().,\-&:;'"]+$/i.test(title)) {
                invalidTitles.push(`Entry ${index + 1}: Invalid characters in document title`);
              }
            });
            
            if (invalidTitles.length === 0) return "❌ Document title validation failed";
            
            return `❌ Invalid document titles:\n${invalidTitles.map(title => `• ${title}`).join('\n')}`;
          }
        },
        {
          // Validate "Issued To" field
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.issuedTo || typeof entry.issuedTo !== 'string') return true;
              
              const issuedTo = entry.issuedTo.trim();
              if (issuedTo === '') return true;
              
              return issuedTo.length >= 2 && issuedTo.length <= 100 &&
                     /^[A-Za-z0-9\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F().,\-&]+$/i.test(issuedTo);
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ 'Issued To' validation error";
            
            const invalidIssuedTo = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.issuedTo || typeof entry.issuedTo !== 'string') return;
              
              const issuedTo = entry.issuedTo.trim();
              if (issuedTo === '') return;
              
              if (issuedTo.length < 2) {
                invalidIssuedTo.push(`Entry ${index + 1}: 'Issued To' must be at least 2 characters`);
              } else if (issuedTo.length > 100) {
                invalidIssuedTo.push(`Entry ${index + 1}: 'Issued To' cannot exceed 100 characters (current: ${issuedTo.length})`);
              } else if (!/^[A-Za-z0-9\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F().,\-&]+$/i.test(issuedTo)) {
                invalidIssuedTo.push(`Entry ${index + 1}: Invalid characters in 'Issued To' field`);
              }
            });
            
            if (invalidIssuedTo.length === 0) return "❌ 'Issued To' validation failed";
            
            return `❌ Invalid 'Issued To' entries:\n${invalidIssuedTo.map(item => `• ${item}`).join('\n')}`;
          }
        },
        {
          // Validate issued date is not in the future
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            return value.every(entry => {
              if (!entry || !entry.issuedDate || typeof entry.issuedDate !== 'string') return true;
              
              const issuedDate = new Date(entry.issuedDate);
              return !isNaN(issuedDate.getTime()) && issuedDate <= today;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Issued date validation error";
            
            const dateErrors = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.issuedDate || typeof entry.issuedDate !== 'string') return;
              
              const date = new Date(entry.issuedDate);
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              
              if (isNaN(date.getTime())) {
                dateErrors.push(`Entry ${index + 1}: Invalid issued date format: "${entry.issuedDate}"`);
              } else if (date > today) {
                dateErrors.push(`Entry ${index + 1}: Issued date cannot be in the future: "${entry.issuedDate}"`);
              }
            });
            
            if (dateErrors.length === 0) return "❌ Issued date validation failed";
            
            return `❌ Issued date errors:\n${dateErrors.map(date => `• ${date}`).join('\n')}`;
          }
        },
        {
          // Validate returned date is valid if provided
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            return value.every(entry => {
              if (!entry || !entry.returnedDate || typeof entry.returnedDate !== 'string') return true;
              
              const returnedDate = new Date(entry.returnedDate);
              return !isNaN(returnedDate.getTime()) && returnedDate <= today;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Returned date validation error";
            
            const dateErrors = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.returnedDate || typeof entry.returnedDate !== 'string') return;
              
              const date = new Date(entry.returnedDate);
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              
              if (isNaN(date.getTime())) {
                dateErrors.push(`Entry ${index + 1}: Invalid returned date format: "${entry.returnedDate}"`);
              } else if (date > today) {
                dateErrors.push(`Entry ${index + 1}: Returned date cannot be in the future: "${entry.returnedDate}"`);
              }
            });
            
            if (dateErrors.length === 0) return "❌ Returned date validation failed";
            
            return `❌ Returned date errors:\n${dateErrors.map(date => `• ${date}`).join('\n')}`;
          }
        },
        {
          // Validate signature format if provided
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.signature || typeof entry.signature !== 'string') return true;
              
              const signature = entry.signature.trim();
              if (signature === '') return true;
              
              return signature.length >= 2 && signature.length <= 50;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Signature validation error";
            
            const signatureErrors = [];
            
            value.forEach((entry, index) => {
              if (entry && entry.signature && entry.signature.trim() !== '') {
                const signature = entry.signature.trim();
                if (signature.length < 2) {
                  signatureErrors.push(`Entry ${index + 1}: Signature must be at least 2 characters`);
                } else if (signature.length > 50) {
                  signatureErrors.push(`Entry ${index + 1}: Signature cannot exceed 50 characters (current: ${signature.length})`);
                }
              }
            });
            
            if (signatureErrors.length === 0) return "❌ Signature validation failed";
            
            return `❌ Signature errors:\n${signatureErrors.map(sig => `• ${sig}`).join('\n')}`;
          }
        },
        {
          // Validate remark length if provided
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.remark || typeof entry.remark !== 'string') return true;
              
              const remark = entry.remark.trim();
              if (remark === '') return true;
              
              return remark.length <= 300;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Remark validation error";
            
            const remarkErrors = [];
            
            value.forEach((entry, index) => {
              if (entry && entry.remark && entry.remark.trim().length > 300) {
                remarkErrors.push(`Entry ${index + 1}: Remark cannot exceed 300 characters (current: ${entry.remark.trim().length})`);
              }
            });
            
            if (remarkErrors.length === 0) return "❌ Remark validation failed";
            
            return `❌ Remark errors:\n${remarkErrors.map(remark => `• ${remark}`).join('\n')}`;
          }
        }
      ]
    }
  },
  
  sections: [
    {
      sectionTitle: "",
      rows: [
        {
          type: "instruction-inline",
          label: "Directorate/Centre Name:",
          name: "directorateName",
        },
        {
          type: "issuance-log-table",
          name: "issuanceLog",
          headers: [
            "S. N",
            "Document Title",
            "Doc. No",
            "Copy No",
            "Issued To",
            "Issued date",
            "Sign.",
            "Returned date",
            "Remark"
          ]
        }
      ]
    }
  ]
};