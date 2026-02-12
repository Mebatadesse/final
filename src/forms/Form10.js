export const OUTGOING_REGISTRATION = {
  formId: 'OUTGOING_REGISTRATION',
  formName: 'Outgoing Registration Form',
  formType: 'registration',
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'incomingRecords'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one outgoing record must be registered
        validate: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return false;
          
          return records.some(record => 
            record && typeof record === 'object' && 
            (record.registrationNumber || record.dateRegistered || record.title || record.sendTo)
          );
        },
        message: "❌ At least one outgoing record must be registered"
      },
      {
        // Rule 2: Validate each record entry that has data
        validate: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return true;
          
          return records.every((record, index) => {
            if (!record || typeof record !== 'object') return true;
            
            // Check if this record has any data
            const hasData = Object.values(record).some(value => 
              value && typeof value === 'string' && value.trim() !== ''
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty outgoing records
            const requiredFields = ['registrationNumber', 'dateRegistered', 'title', 'sendTo'];
            
            return requiredFields.every(field => {
              const fieldValue = record[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return "❌ Outgoing records data is invalid";
          
          const incompleteEntries = [];
          
          records.forEach((record, index) => {
            if (!record || typeof record !== 'object') return;
            
            // Check if record has any data
            const hasData = Object.values(record).some(value => 
              value && typeof value === 'string' && value.trim() !== ''
            );
            
            if (!hasData) return; // Skip empty entries
            
            // Check required fields
            const requiredFields = ['registrationNumber', 'dateRegistered', 'title', 'sendTo'];
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = record[field];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                const fieldNames = {
                  'registrationNumber': 'Registration Number',
                  'dateRegistered': 'Date Registered',
                  'title': 'Title/Subject',
                  'sendTo': 'Send To',
                  'enclosures': 'Enclosures',
                  'fileNo': 'File Number',
                  'registeredBy': 'Registered By',
                  'implementation': 'Implementation',
                  'signature': 'Signature'
                };
                missingFields.push(fieldNames[field] || field);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteEntries.push(`Record ${index + 1}: Missing ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteEntries.length === 0) return "❌ Outgoing record validation failed";
          
          return `❌ Incomplete outgoing records:\n${incompleteEntries.map(entry => `• ${entry}`).join('\n')}`;
        }
      },
      {
        // Rule 3: Validate registration number format
        validate: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return true;
          
          return records.every(record => {
            if (!record || typeof record !== 'object') return true;
            
            const regNumber = record.registrationNumber;
            if (!regNumber || typeof regNumber !== 'string') return true;
            
            // Registration number should match pattern like "OR/2024/001" or similar
            const trimmed = regNumber.trim();
            if (trimmed === '') return true;
            
            // Accept alphanumeric with slashes, dashes, dots
            return /^[A-Za-z0-9./-]+$/.test(trimmed);
          });
        },
        message: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return "❌ Registration number validation error";
          
          const invalidNumbers = [];
          
          records.forEach((record, index) => {
            if (!record || typeof record !== 'object') return;
            
            const regNumber = record.registrationNumber;
            if (!regNumber || typeof regNumber !== 'string') return;
            
            const trimmed = regNumber.trim();
            if (trimmed === '') return;
            
            if (!/^[A-Za-z0-9./-]+$/.test(trimmed)) {
              invalidNumbers.push(`Record ${index + 1}: Invalid format "${regNumber}" (letters, numbers, ., /, - only)`);
            }
          });
          
          if (invalidNumbers.length === 0) return "❌ Invalid registration numbers";
          
          return `❌ Invalid registration numbers:\n${invalidNumbers.map(num => `• ${num}`).join('\n')}`;
        }
      },
      {
        // Rule 4: Validate dates are not in future
        validate: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return true;
          
          return records.every(record => {
            if (!record || typeof record !== 'object') return true;
            
            const dateStr = record.dateRegistered;
            if (!dateStr || typeof dateStr !== 'string') return true;
            
            const trimmed = dateStr.trim();
            if (trimmed === '') return true;
            
            const date = new Date(trimmed);
            if (isNaN(date.getTime())) return false;
            
            const today = new Date();
            today.setHours(23, 59, 59, 999);
            
            return date <= today;
          });
        },
        message: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return "❌ Date validation error";
          
          const futureDates = [];
          
          records.forEach((record, index) => {
            if (!record || typeof record !== 'object') return;
            
            const dateStr = record.dateRegistered;
            if (!dateStr || typeof dateStr !== 'string') return;
            
            const trimmed = dateStr.trim();
            if (trimmed === '') return;
            
            const date = new Date(trimmed);
            if (isNaN(date.getTime())) {
              futureDates.push(`Record ${index + 1}: Invalid date format "${dateStr}"`);
              return;
            }
            
            const today = new Date();
            today.setHours(23, 59, 59, 999);
            
            if (date > today) {
              futureDates.push(`Record ${index + 1}: Date cannot be in the future "${dateStr}"`);
            }
          });
          
          if (futureDates.length === 0) return "❌ Date validation failed";
          
          return `❌ Invalid dates:\n${futureDates.map(date => `• ${date}`).join('\n')}`;
        }
      },
      {
        // Rule 5: Validate file number format
        validate: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return true;
          
          return records.every(record => {
            if (!record || typeof record !== 'object') return true;
            
            const fileNo = record.fileNo;
            if (!fileNo || typeof fileNo !== 'string') return true;
            
            const trimmed = fileNo.trim();
            if (trimmed === '') return true;
            
            // File number should be valid format
            return /^[A-Za-z0-9./-]+$/.test(trimmed);
          });
        },
        message: (formData) => {
          const records = formData.incomingRecords;
          if (!records || !Array.isArray(records)) return "❌ File number validation error";
          
          const invalidFiles = [];
          
          records.forEach((record, index) => {
            if (!record || typeof record !== 'object') return;
            
            const fileNo = record.fileNo;
            if (!fileNo || typeof fileNo !== 'string') return;
            
            const trimmed = fileNo.trim();
            if (trimmed === '') return;
            
            if (!/^[A-Za-z0-9./-]+$/.test(trimmed)) {
              invalidFiles.push(`Record ${index + 1}: Invalid file number "${fileNo}" (letters, numbers, ., /, - only)`);
            }
          });
          
          if (invalidFiles.length === 0) return "❌ Invalid file numbers";
          
          return `❌ Invalid file numbers:\n${invalidFiles.map(file => `• ${file}`).join('\n')}`;
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      incomingRecords: [
        {
          // Validate maximum entries
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 50;
          },
          message: (value, formData) => {
            if (value && value.length > 50) {
              return `❌ Maximum 50 outgoing records allowed (current: ${value.length})`;
            }
            return "❌ Too many outgoing records";
          }
        },
        {
          // Validate registration numbers are unique
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            const regNumbers = value
              .filter(record => record && record.registrationNumber)
              .map(record => record.registrationNumber.trim().toUpperCase());
            
            const uniqueNumbers = new Set(regNumbers);
            return uniqueNumbers.size === regNumbers.length;
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Registration number uniqueness error";
            
            const duplicates = [];
            const seen = new Set();
            
            value.forEach((record, index) => {
              if (!record || !record.registrationNumber) return;
              
              const regNum = record.registrationNumber.trim().toUpperCase();
              if (regNum === '') return;
              
              if (seen.has(regNum)) {
                duplicates.push(`Record ${index + 1}: Duplicate registration number "${record.registrationNumber}"`);
              } else {
                seen.add(regNum);
              }
            });
            
            if (duplicates.length === 0) return "❌ Duplicate registration numbers";
            
            return `❌ Duplicate registration numbers:\n${duplicates.map(dup => `• ${dup}`).join('\n')}`;
          }
        },
        {
          // Validate title length
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(record => {
              if (!record || !record.title || typeof record.title !== 'string') return true;
              return record.title.trim().length <= 500;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Title length validation error";
            
            const longTitles = [];
            
            value.forEach((record, index) => {
              if (record && record.title && record.title.length > 500) {
                longTitles.push(`Record ${index + 1}: ${record.title.length} characters (max: 500)`);
              }
            });
            
            if (longTitles.length === 0) return "❌ Title length validation failed";
            
            return `❌ Titles too long:\n${longTitles.map(title => `• ${title}`).join('\n')}`;
          }
        },
        {
          // Validate "Send To" field
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(record => {
              if (!record || !record.sendTo || typeof record.sendTo !== 'string') return true;
              
              const sendTo = record.sendTo.trim();
              if (sendTo === '') return true;
              
              // "Send To" should have reasonable content
              return sendTo.length >= 2 && sendTo.length <= 200;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Send To validation error";
            
            const invalidSendTo = [];
            
            value.forEach((record, index) => {
              if (!record || !record.sendTo || typeof record.sendTo !== 'string') return;
              
              const sendTo = record.sendTo.trim();
              if (sendTo === '') return;
              
              if (sendTo.length < 2) {
                invalidSendTo.push(`Record ${index + 1}: "Send To" must be at least 2 characters`);
              } else if (sendTo.length > 200) {
                invalidSendTo.push(`Record ${index + 1}: "Send To" cannot exceed 200 characters (current: ${sendTo.length})`);
              }
            });
            
            if (invalidSendTo.length === 0) return "❌ Send To validation failed";
            
            return `❌ Invalid "Send To" fields:\n${invalidSendTo.map(st => `• ${st}`).join('\n')}`;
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
          type: "incoming-reg-table",
          name: "incomingRecords",
          headers: [
            { am: "የምዝገባ ቁጥር", en: "Registration Number" },
            { am: "የተመዘገበበት ቀን", en: "Date Registered" },
            { am: "የሰነዱ ርዕስ/ጉዳይ", en: "Title of the Record/Document/Subject" },
            { am: "አባሪ", en: "Enclosures" },
            { am: "ለማን ተላከ", en: "Send to" },
            { am: "ኮፒው የተያያዘበት የፋይል ቁጥር", en: "File No. In which the Copy is Attached" },
            { am: "ያስመዘገበው ስም እና ፊርማ", en: "Registered by Name & Sign." },
            { am: "አፈፃፀም", en: "Implementation" },
            { am: "ፊርማ", en: "Signature" }
          ]
        }
      ]
    }
  ]
};