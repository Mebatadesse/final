export const FILE_DELIVERY_FORM = {
  formId: 'FILE_DELIVERY_FORM',
  formName: 'File Delivery Form',
  formType: 'log',
  
  // VALIDATION CONFIGURATION
  validation: {
    // 1. Required fields
    requiredFields: [
      'deliveryLog'
    ],
    
    // 2. Custom rules
    customRules: [
      {
        // Check if at least one row has data
        validate: (formData) => {
          const deliveryLog = formData.deliveryLog;
          if (!deliveryLog || !Array.isArray(deliveryLog) || deliveryLog.length === 0) {
            return false;
          }
          
          return deliveryLog.some(row => {
            if (!row || typeof row !== 'object') return false;
            
            // Check if any field has data
            return Object.values(row).some(value => 
              value && typeof value === 'string' && value.trim() !== ''
            );
          });
        },
        message: "❌ At least one row must be filled in the delivery log"
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      deliveryLog: [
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
              const requiredFields = ['fileNo', 'deliveredTo', 'date', 'signature', 'issuedBy'];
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
              return "❌ Delivery log is empty";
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
              const requiredFields = ['fileNo', 'deliveredTo', 'date', 'signature', 'issuedBy'];
              const missingFields = [];
              
              requiredFields.forEach(field => {
                const fieldValue = row[field];
                if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                  const fieldLabels = {
                    'fileNo': 'File No.',
                    'deliveredTo': 'Delivered To', 
                    'date': 'Date',
                    'signature': 'Signature',
                    'issuedBy': 'Issued By'
                  };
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
          // Validate dates
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            const today = new Date();
            today.setHours(23, 59, 59, 999);
            
            return value.every(row => {
              if (!row) return true;
              
              // Check delivery date
              if (row.date && row.date.trim() !== '') {
                const deliveryDate = new Date(row.date);
                if (isNaN(deliveryDate.getTime())) return false;
                if (deliveryDate > today) return false;
              }
              
              // Check return date
              if (row.returned && row.returned.trim() !== '') {
                const returnDate = new Date(row.returned);
                if (isNaN(returnDate.getTime())) return false;
                if (returnDate > today) return false;
                
                // Return date must be after delivery date
                if (row.date && row.date.trim() !== '') {
                  const deliveryDate = new Date(row.date);
                  if (returnDate < deliveryDate) return false;
                }
              }
              
              return true;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Date validation error";
            
            const dateErrors = [];
            const today = new Date();
            today.setHours(23, 59, 59, 999);
            
            value.forEach((row, index) => {
              if (!row) return;
              
              // Check delivery date
              if (row.date && row.date.trim() !== '') {
                const deliveryDate = new Date(row.date);
                if (isNaN(deliveryDate.getTime())) {
                  dateErrors.push(`Row ${index + 1}: Invalid delivery date "${row.date}"`);
                } else if (deliveryDate > today) {
                  dateErrors.push(`Row ${index + 1}: Delivery date cannot be in future "${row.date}"`);
                }
              }
              
              // Check return date
              if (row.returned && row.returned.trim() !== '') {
                const returnDate = new Date(row.returned);
                if (isNaN(returnDate.getTime())) {
                  dateErrors.push(`Row ${index + 1}: Invalid return date "${row.returned}"`);
                } else if (returnDate > today) {
                  dateErrors.push(`Row ${index + 1}: Return date cannot be in future "${row.returned}"`);
                } else if (row.date && row.date.trim() !== '') {
                  const deliveryDate = new Date(row.date);
                  if (returnDate < deliveryDate) {
                    dateErrors.push(`Row ${index + 1}: Return date must be after delivery date`);
                  }
                }
              }
            });
            
            if (dateErrors.length === 0) return "❌ Date errors found";
            
            return `❌ Date errors:\n${dateErrors.map(error => `• ${error}`).join('\n')}`;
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
          type: "log-table",
          name: "deliveryLog",
          headers: [
            { primary: "ተ.ቁ", secondary: "S.N." },
            { primary: "የፋይል ቁጥር", secondary: "File No." },
            { primary: "የፋይሉን ተረካቢ", secondary: "File Delivered to" },
            { primary: "ቀን", secondary: "Date" },
            { primary: "ፊርማ", secondary: "Signature" },
            { primary: "የፋይሉን አስረካቢ", secondary: "Issued By" },
            { primary: "የተመለሰበት ቀን", secondary: "Returned" },
            { primary: "ምልክታ", secondary: "Remarks" },
            { primary: "", secondary: "" } // Column for delete button
          ],
          initialRowCount: 10,
          addButtonLabel: "+ Add New Row"
        }
      ]
    }
  ]
};