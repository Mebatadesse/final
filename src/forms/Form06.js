export const INCOMING_RECORDS = {
  formId: 'INCOMING_RECORDS',
  formName: 'Incoming Records Register Form',
  formType: 'records',
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields for the records table
    requiredFields: [
      'incomingRecords'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one row must be filled
        validate: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return false;
          
          return records.some(row => {
            if (!row || typeof row !== 'object') return false;
            
            // Check if any required field has data
            const requiredFields = [
              'registrationNo', 'sourceSender', 'title', 
              'dateReceived', 'referredTo', 'registeredByNameSign'
            ];
            
            return requiredFields.some(field => {
              const value = row[field];
              return value && typeof value === 'string' && value.trim() !== '';
            });
          });
        },
        message: "❌ At least one incoming record must be filled"
      },
      {
        // Rule 2: Validate registration numbers format
        validate: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return true;
          
          const regNoPattern = /^[A-Za-z0-9./-]+$/;
          
          return records.every(row => {
            if (!row || !row.registrationNo || row.registrationNo.trim() === '') return true;
            return regNoPattern.test(row.registrationNo.trim());
          });
        },
        message: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return "❌ Registration number validation error";
          
          const invalidRows = [];
          
          records.forEach((row, index) => {
            if (row && row.registrationNo && row.registrationNo.trim() !== '' && 
                !/^[A-Za-z0-9./-]+$/.test(row.registrationNo.trim())) {
              invalidRows.push(`Row ${index + 1}: "${row.registrationNo}"`);
            }
          });
          
          if (invalidRows.length === 0) return "❌ Invalid registration numbers";
          
          return `❌ Invalid registration number format (letters, numbers, ., /, - only):\n${invalidRows.map(row => `• ${row}`).join('\n')}`;
        }
      },
      {
        // Rule 3: Validate all dates are valid and not in future
        validate: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return true;
          
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          
          return records.every(row => {
            if (!row) return true;
            
            // Check date received
            if (row.dateReceived && row.dateReceived.trim() !== '') {
              const receivedDate = new Date(row.dateReceived);
              if (isNaN(receivedDate.getTime())) return false;
              if (receivedDate > today) return false;
            }
            
            return true;
          });
        },
        message: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return "❌ Date validation error";
          
          const dateErrors = [];
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          
          records.forEach((row, index) => {
            if (!row) return;
            
            // Check date received
            if (row.dateReceived && row.dateReceived.trim() !== '') {
              const receivedDate = new Date(row.dateReceived);
              if (isNaN(receivedDate.getTime())) {
                dateErrors.push(`Row ${index + 1}: Invalid date received "${row.dateReceived}"`);
              } else if (receivedDate > today) {
                dateErrors.push(`Row ${index + 1}: Date received cannot be in future "${row.dateReceived}"`);
              }
            }
          });
          
          if (dateErrors.length === 0) return "❌ Date errors found";
          
          return `❌ Date errors:\n${dateErrors.map(error => `• ${error}`).join('\n')}`;
        }
      },
      {
        // Rule 4: Check for duplicate registration numbers
        validate: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return true;
          
          const regNumbers = records
            .filter(row => row && row.registrationNo && row.registrationNo.trim() !== '')
            .map(row => row.registrationNo.trim().toUpperCase());
          
          const uniqueRegNumbers = new Set(regNumbers);
          
          return regNumbers.length === uniqueRegNumbers.size;
        },
        message: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return "❌ Duplicate registration numbers";
          
          const regNumberCount = {};
          const duplicateRows = [];
          
          records.forEach((row, index) => {
            if (row && row.registrationNo && row.registrationNo.trim() !== '') {
              const regNo = row.registrationNo.trim().toUpperCase();
              if (!regNumberCount[regNo]) {
                regNumberCount[regNo] = [];
              }
              regNumberCount[regNo].push(index + 1);
            }
          });
          
          // Find duplicates
          Object.entries(regNumberCount).forEach(([regNo, rows]) => {
            if (rows.length > 1) {
              duplicateRows.push(`Registration No. "${regNo}" appears in rows: ${rows.join(', ')}`);
            }
          });
          
          if (duplicateRows.length === 0) return "❌ Duplicate registration number error";
          
          return `❌ Duplicate registration numbers found:\n${duplicateRows.map(error => `• ${error}`).join('\n')}`;
        }
      },
      {
        // Rule 5: Names must be at least 2 characters
        validate: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return true;
          
          return records.every(row => {
            if (!row) return true;
            
            const nameFields = ['sourceSender', 'referredTo', 'registeredByNameSign'];
            return nameFields.every(field => {
              if (!row[field] || row[field].trim() === '') return true;
              return row[field].trim().length >= 2;
            });
          });
        },
        message: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return "❌ Name validation error";
          
          const nameErrors = [];
          
          records.forEach((row, index) => {
            if (!row) return;
            
            // Check source/sender
            if (row.sourceSender && row.sourceSender.trim() !== '' && row.sourceSender.trim().length < 2) {
              nameErrors.push(`Row ${index + 1}: Source/Sender must be at least 2 characters`);
            }
            
            // Check referred to
            if (row.referredTo && row.referredTo.trim() !== '' && row.referredTo.trim().length < 2) {
              nameErrors.push(`Row ${index + 1}: Referred To must be at least 2 characters`);
            }
            
            // Check registered by
            if (row.registeredByNameSign && row.registeredByNameSign.trim() !== '' && row.registeredByNameSign.trim().length < 2) {
              nameErrors.push(`Row ${index + 1}: Registered By must be at least 2 characters`);
            }
          });
          
          if (nameErrors.length === 0) return "❌ Name validation failed";
          
          return `❌ Name errors (minimum 2 characters):\n${nameErrors.map(error => `• ${error}`).join('\n')}`;
        }
      }
    ],
    
    // 3. Field-specific validators for the records table
    fieldValidators: {
      incomingRecords: [
        {
          // Validate each row that has data
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return false;
            
            return value.every((row, index) => {
              if (!row || typeof row !== 'object') return true;
              
              // Check if row has any data
              const hasData = Object.values(row).some(val => 
                val && typeof val === 'string' && val.trim() !== ''
              );
              
              if (!hasData) return true; // Skip empty rows
              
              // Required fields for non-empty rows
              const requiredFields = [
                'registrationNo', 'sourceSender', 'title', 
                'dateReceived', 'referredTo', 'registeredByNameSign'
              ];
              
              return requiredFields.every(field => {
                const fieldValue = row[field];
                return fieldValue && 
                       typeof fieldValue === 'string' && 
                       fieldValue.trim() !== '';
              });
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) {
              return "❌ Incoming records is empty";
            }
            
            const incompleteRows = [];
            
            value.forEach((row, index) => {
              if (!row || typeof row !== 'object') return;
              
              // Check if row has any data
              const hasData = Object.values(row).some(val => 
                val && typeof val === 'string' && val.trim() !== ''
              );
              
              if (!hasData) return; // Skip empty rows
              
              // Check required fields
              const requiredFields = [
                'registrationNo', 'sourceSender', 'title', 
                'dateReceived', 'referredTo', 'registeredByNameSign'
              ];
              
              const fieldLabels = {
                'registrationNo': 'Registration No.',
                'sourceSender': 'Source/Sender',
                'title': 'Title',
                'dateReceived': 'Date Received',
                'referredTo': 'Referred To',
                'registeredByNameSign': 'Registered By Name & Sign.',
                'enclosures': 'Enclosures',
                'fileNo': 'File No.',
                'implementation': 'Implementation',
                'signature': 'Signature'
              };
              
              const missingFields = [];
              
              requiredFields.forEach(field => {
                const fieldValue = row[field];
                if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                  missingFields.push(fieldLabels[field] || field);
                }
              });
              
              if (missingFields.length > 0) {
                incompleteRows.push(`Row ${index + 1}: Missing ${missingFields.join(', ')}`);
              }
            });
            
            if (incompleteRows.length === 0) {
              return "❌ All rows must be completely filled";
            }
            
            return `❌ Please fill all required fields:\n${incompleteRows.map(row => `• ${row}`).join('\n')}`;
          }
        },
        {
          // Validate file number format
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(row => {
              if (!row || !row.fileNo || row.fileNo.trim() === '') return true;
              return /^[A-Za-z0-9./-]+$/.test(row.fileNo.trim());
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ File number validation error";
            
            const invalidRows = [];
            
            value.forEach((row, index) => {
              if (row && row.fileNo && row.fileNo.trim() !== '' && !/^[A-Za-z0-9./-]+$/.test(row.fileNo.trim())) {
                invalidRows.push(`Row ${index + 1}: "${row.fileNo}"`);
              }
            });
            
            if (invalidRows.length === 0) return "❌ Invalid file numbers";
            
            return `❌ Invalid file number format (letters, numbers, ., /, - only):\n${invalidRows.map(row => `• ${row}`).join('\n')}`;
          }
        },
        {
          // Validate title length
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(row => {
              if (!row || !row.title) return true;
              return row.title.length <= 200;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Title validation error";
            
            const longTitles = [];
            
            value.forEach((row, index) => {
              if (row && row.title && row.title.length > 200) {
                longTitles.push(`Row ${index + 1}: ${row.title.length} characters (max: 200)`);
              }
            });
            
            if (longTitles.length === 0) return "❌ Title validation failed";
            
            return `❌ Titles too long:\n${longTitles.map(error => `• ${error}`).join('\n')}`;
          }
        },
        {
          // Validate enclosures length
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(row => {
              if (!row || !row.enclosures) return true;
              return row.enclosures.length <= 100;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Enclosures validation error";
            
            const longEnclosures = [];
            
            value.forEach((row, index) => {
              if (row && row.enclosures && row.enclosures.length > 100) {
                longEnclosures.push(`Row ${index + 1}: ${row.enclosures.length} characters (max: 100)`);
              }
            });
            
            if (longEnclosures.length === 0) return "❌ Enclosures validation failed";
            
            return `❌ Enclosures too long:\n${longEnclosures.map(error => `• ${error}`).join('\n')}`;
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
          type: "records-table",
          name: "incomingRecords",
          headers: [
            "Registration No.", 
            "Enclosures", 
            "Source/Sender of the Document/Record", 
            "Title of the Record/Document/Subject", 
            "Date Received", 
            "Referred to", 
            "File No.", 
            "Registered by Name & Sign.", 
            "Implementation", 
            "Signature"
          ],
          rowCount: 10
        }
      ]
    }
  ]
};