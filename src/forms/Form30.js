export const RECORD_DISPOSAL = {
  formId: "FORM_30",
  formName: "Record Disposal Request Form",
  formType: "record-disposal",
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'disposalJustification',
      'reqName',
      'reqDesignation',
      'reqSignature',
      'reqDate'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one disposal item must be specified
        validate: (formData) => {
          const disposalItems = formData.disposalItems;
          if (!disposalItems || !Array.isArray(disposalItems)) return false;
          
          return disposalItems.some(item => 
            item && typeof item === 'object' && 
            (item.documentTitle || item.documentId || item.methodOfDisposal)
          );
        },
        message: "❌ At least one record/document must be specified for disposal"
      },
      {
        // Rule 2: Validate each disposal item that has data
        validate: (formData) => {
          const disposalItems = formData.disposalItems;
          if (!disposalItems || !Array.isArray(disposalItems)) return true;
          
          return disposalItems.every((item, index) => {
            if (!item || typeof item !== 'object') return true;
            
            // Check if this entry has any data
            const hasData = Object.values(item).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty disposal items
            const requiredFields = ['documentTitle', 'documentId', 'methodOfDisposal'];
            
            return requiredFields.every(field => {
              const fieldValue = item[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const disposalItems = formData.disposalItems;
          if (!disposalItems || !Array.isArray(disposalItems)) return "❌ Disposal items data is invalid";
          
          const incompleteEntries = [];
          
          disposalItems.forEach((item, index) => {
            if (!item || typeof item !== 'object') return;
            
            // Check if entry has any data
            const hasData = Object.values(item).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return; // Skip empty entries
            
            // Check required fields
            const requiredFields = [
              { key: 'documentTitle', label: 'Document Title' },
              { key: 'documentId', label: 'Document/Records ID' },
              { key: 'methodOfDisposal', label: 'Method of Disposal' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = item[field.key];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteEntries.push(`Disposal Item ${index + 1}: Missing ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteEntries.length === 0) return "❌ Disposal item validation failed";
          
          return `❌ Incomplete disposal items:\n${incompleteEntries.map(entry => `• ${entry}`).join('\n')}`;
        }
      },
      {
        // Rule 3: Validate disposal justification is meaningful
        validate: (formData) => {
          const disposalJustification = formData.disposalJustification;
          if (!disposalJustification) return false;
          
          const trimmed = disposalJustification.trim();
          return trimmed.length >= 50 && trimmed.length <= 1000;
        },
        message: (formData) => {
          const disposalJustification = formData.disposalJustification;
          
          if (!disposalJustification) {
            return "❌ Disposal justification is required";
          }
          
          const trimmed = disposalJustification.trim();
          if (trimmed.length < 50) {
            return `❌ Disposal justification must be at least 50 characters (current: ${trimmed.length})`;
          }
          
          if (trimmed.length > 1000) {
            return `❌ Disposal justification cannot exceed 1000 characters (current: ${trimmed.length})`;
          }
          
          return "❌ Disposal justification validation failed";
        }
      },
      {
        // Rule 4: Validate request date is not in the future
        validate: (formData) => {
          const reqDate = formData.reqDate;
          if (!reqDate) return true;
          
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          const date = new Date(reqDate);
          return !isNaN(date.getTime()) && date <= today;
        },
        message: (formData) => {
          const reqDate = formData.reqDate;
          
          if (!reqDate) return "❌ Request date is required";
          
          const date = new Date(reqDate);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          if (isNaN(date.getTime())) {
            return `❌ Invalid date format: "${reqDate}". Use YYYY-MM-DD format`;
          }
          
          if (date > today) {
            return "❌ Request date cannot be in the future";
          }
          
          return "❌ Request date validation failed";
        }
      },
      {
        // Rule 5: Validate document ID format
        validate: (formData) => {
          const disposalItems = formData.disposalItems;
          if (!disposalItems || !Array.isArray(disposalItems)) return true;
          
          return disposalItems.every(item => {
            if (!item || !item.documentId || typeof item.documentId !== 'string') return true;
            
            const docId = item.documentId.trim();
            if (docId === '') return true;
            
            // Document ID format: Various formats accepted
            return /^[A-Za-z0-9/.-]{3,30}$/.test(docId);
          });
        },
        message: (formData) => {
          const disposalItems = formData.disposalItems;
          if (!disposalItems || !Array.isArray(disposalItems)) return "❌ Document ID validation error";
          
          const invalidDocIds = [];
          
          disposalItems.forEach((item, index) => {
            if (!item || !item.documentId || typeof item.documentId !== 'string') return;
            
            const docId = item.documentId.trim();
            if (docId === '') return;
            
            if (!/^[A-Za-z0-9/.-]{3,30}$/.test(docId)) {
              invalidDocIds.push(`Item ${index + 1}: Invalid document ID "${docId}" (valid: alphanumeric with /.-)`);
            }
          });
          
          if (invalidDocIds.length === 0) return "❌ Document ID validation failed";
          
          return `❌ Invalid document IDs:\n${invalidDocIds.map(doc => `• ${doc}`).join('\n')}`;
        }
      },
      {
        // Rule 6: Validate method of disposal is from approved list
        validate: (formData) => {
          const disposalItems = formData.disposalItems;
          if (!disposalItems || !Array.isArray(disposalItems)) return true;
          
          const validMethods = ['Shredding', 'Burning', 'Recycling', 'Secure Disposal', 
                               'Digital Erasure', 'Archival Transfer', 'Confidential Waste',
                               'አባሪ', 'ማቃጠል', 'እንደገና መጠቀም', 'የማጥፋት', 'ዲጂታል ማጥፋት'];
          
          return disposalItems.every(item => {
            if (!item || !item.methodOfDisposal || typeof item.methodOfDisposal !== 'string') return true;
            
            const method = item.methodOfDisposal.trim();
            if (method === '') return true;
            
            return validMethods.some(valid => 
              method.toLowerCase() === valid.toLowerCase()
            );
          });
        },
        message: (formData) => {
          const disposalItems = formData.disposalItems;
          if (!disposalItems || !Array.isArray(disposalItems)) return "❌ Disposal method validation error";
          
          const validMethods = ['Shredding', 'Burning', 'Recycling', 'Secure Disposal', 
                               'Digital Erasure', 'Archival Transfer', 'Confidential Waste',
                               'አባሪ', 'ማቃጠል', 'እንደገና መጠቀም', 'የማጥፋት', 'ዲጂታል ማጥፋት'];
          const invalidMethods = [];
          
          disposalItems.forEach((item, index) => {
            if (!item || !item.methodOfDisposal || typeof item.methodOfDisposal !== 'string') return;
            
            const method = item.methodOfDisposal.trim();
            if (method === '') return;
            
            const isValid = validMethods.some(valid => 
              method.toLowerCase() === valid.toLowerCase()
            );
            
            if (!isValid) {
              invalidMethods.push(`Item ${index + 1}: Invalid disposal method "${method}" (valid: ${validMethods.join(', ')})`);
            }
          });
          
          if (invalidMethods.length === 0) return "❌ Disposal method validation failed";
          
          return `❌ Invalid disposal methods:\n${invalidMethods.map(method => `• ${method}`).join('\n')}`;
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      disposalJustification: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const trimmed = value.trim();
            return trimmed.length >= 50 && trimmed.length <= 1000;
          },
          message: (value) => {
            if (!value) return "❌ Disposal justification is required";
            
            const trimmed = value.trim();
            if (trimmed.length < 50) {
              return `❌ Justification must be at least 50 characters (current: ${trimmed.length})`;
            }
            
            if (trimmed.length > 1000) {
              return `❌ Justification cannot exceed 1000 characters (current: ${trimmed.length})`;
            }
            
            return "❌ Justification validation failed";
          }
        }
      ],
      reqName: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const trimmed = value.trim();
            return trimmed.length >= 2 && trimmed.length <= 100;
          },
          message: (value) => {
            if (!value) return "❌ Requester name is required";
            
            const trimmed = value.trim();
            if (trimmed.length < 2) {
              return "❌ Name must be at least 2 characters";
            }
            
            if (trimmed.length > 100) {
              return `❌ Name cannot exceed 100 characters (current: ${trimmed.length})`;
            }
            
            return "❌ Name validation failed";
          }
        }
      ],
      reqDesignation: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const trimmed = value.trim();
            return trimmed.length >= 2 && trimmed.length <= 100;
          },
          message: (value) => {
            if (!value) return "❌ Requester designation is required";
            
            const trimmed = value.trim();
            if (trimmed.length < 2) {
              return "❌ Designation must be at least 2 characters";
            }
            
            if (trimmed.length > 100) {
              return `❌ Designation cannot exceed 100 characters (current: ${trimmed.length})`;
            }
            
            return "❌ Designation validation failed";
          }
        }
      ],
      reqSignature: [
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
      reqDate: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const date = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            return !isNaN(date.getTime()) && date <= today;
          },
          message: (value) => {
            if (!value) return "❌ Request date is required";
            
            const date = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (isNaN(date.getTime())) {
              return `❌ Invalid date format: "${value}". Use YYYY-MM-DD format`;
            }
            
            if (date > today) {
              return "❌ Request date cannot be in the future";
            }
            
            return "❌ Date validation failed";
          }
        }
      ],
      disposalItems: [
        {
          // Validate maximum entries
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 100;
          },
          message: (value) => {
            if (value && value.length > 100) {
              return `❌ Maximum 100 disposal items allowed (current: ${value.length})`;
            }
            return "❌ Too many disposal items";
          }
        },
        {
          // Validate document title format
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(item => {
              if (!item || !item.documentTitle || typeof item.documentTitle !== 'string') return true;
              
              const title = item.documentTitle.trim();
              if (title === '') return true;
              
              return title.length >= 5 && title.length <= 200;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Document title validation error";
            
            const invalidTitles = [];
            
            value.forEach((item, index) => {
              if (!item || !item.documentTitle || typeof item.documentTitle !== 'string') return;
              
              const title = item.documentTitle.trim();
              if (title === '') return;
              
              if (title.length < 5) {
                invalidTitles.push(`Item ${index + 1}: Document title must be at least 5 characters`);
              } else if (title.length > 200) {
                invalidTitles.push(`Item ${index + 1}: Document title cannot exceed 200 characters (current: ${title.length})`);
              }
            });
            
            if (invalidTitles.length === 0) return "❌ Document title validation failed";
            
            return `❌ Invalid document titles:\n${invalidTitles.map(title => `• ${title}`).join('\n')}`;
          }
        },
        {
          // Validate file volume number format if provided
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(item => {
              if (!item || !item.fileVolume || typeof item.fileVolume !== 'string') return true;
              
              const volume = item.fileVolume.trim();
              if (volume === '') return true;
              
              return /^[A-Za-z0-9.-]{1,20}$/.test(volume);
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ File volume validation error";
            
            const invalidVolumes = [];
            
            value.forEach((item, index) => {
              if (!item || !item.fileVolume || typeof item.fileVolume !== 'string') return;
              
              const volume = item.fileVolume.trim();
              if (volume === '') return;
              
              if (!/^[A-Za-z0-9.-]{1,20}$/.test(volume)) {
                invalidVolumes.push(`Item ${index + 1}: Invalid file volume number "${volume}"`);
              }
            });
            
            if (invalidVolumes.length === 0) return "❌ File volume validation failed";
            
            return `❌ Invalid file volume numbers:\n${invalidVolumes.map(vol => `• ${vol}`).join('\n')}`;
          }
        },
        {
          // Validate number of pages if provided
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(item => {
              if (!item || !item.numberOfPages || typeof item.numberOfPages !== 'string') return true;
              
              const pages = item.numberOfPages.trim();
              if (pages === '') return true;
              
              const pagesNum = parseInt(pages);
              return !isNaN(pagesNum) && pagesNum > 0 && pagesNum <= 10000;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Number of pages validation error";
            
            const invalidPages = [];
            
            value.forEach((item, index) => {
              if (!item || !item.numberOfPages || typeof item.numberOfPages !== 'string') return;
              
              const pages = item.numberOfPages.trim();
              if (pages === '') return;
              
              const pagesNum = parseInt(pages);
              if (isNaN(pagesNum)) {
                invalidPages.push(`Item ${index + 1}: Number of pages must be a valid number: "${pages}"`);
              } else if (pagesNum <= 0) {
                invalidPages.push(`Item ${index + 1}: Number of pages must be greater than 0: "${pages}"`);
              } else if (pagesNum > 10000) {
                invalidPages.push(`Item ${index + 1}: Number of pages cannot exceed 10,000: "${pages}"`);
              }
            });
            
            if (invalidPages.length === 0) return "❌ Number of pages validation failed";
            
            return `❌ Invalid number of pages:\n${invalidPages.map(pages => `• ${pages}`).join('\n')}`;
          }
        },
        {
          // Validate disposal method length
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(item => {
              if (!item || !item.methodOfDisposal || typeof item.methodOfDisposal !== 'string') return true;
              
              const method = item.methodOfDisposal.trim();
              if (method === '') return true;
              
              return method.length >= 2 && method.length <= 50;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Disposal method validation error";
            
            const methodErrors = [];
            
            value.forEach((item, index) => {
              if (!item || !item.methodOfDisposal || typeof item.methodOfDisposal !== 'string') return;
              
              const method = item.methodOfDisposal.trim();
              if (method === '') return;
              
              if (method.length < 2) {
                methodErrors.push(`Item ${index + 1}: Disposal method must be at least 2 characters`);
              } else if (method.length > 50) {
                methodErrors.push(`Item ${index + 1}: Disposal method cannot exceed 50 characters (current: ${method.length})`);
              }
            });
            
            if (methodErrors.length === 0) return "❌ Disposal method validation failed";
            
            return `❌ Invalid disposal method lengths:\n${methodErrors.map(method => `• ${method}`).join('\n')}`;
          }
        }
      ]
    }
  },
  
  sections: [
    {
      sectionTitle: "Part 1: To be Completed by the Requester",
      rows: [
        {
          type: "disposal-request-table",
          name: "disposalItems",
          headers: [
            "S/N", 
            "Title of the Document/Record", 
            "Document/Records ID", 
            "File Volume No.", 
            "No. of Pages", 
            "Method of Disposal"
          ]
        },
        {
          type: "large-justification-box",
          label: "Disposal Justification",
          name: "disposalJustification"
        },
        {
          type: "requester-complex-footer",
          title: "Requested by",
          fields: [
            { label: "Name:", name: "reqName" },
            { label: "Designation:", name: "reqDesignation" },
            { label: "Signature:", name: "reqSignature" },
            { label: "Date:", name: "reqDate", isDate: true }
          ]
        }
      ]
    }
  ]
};