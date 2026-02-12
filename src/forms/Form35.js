export const RISK_IDENTIFICATION = {
  formId: "FORM_35",
  formName: "Risk Identification Form",
  formType: "risk-identification",
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'department',
      'identificationDate',
      'riskEntries'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one risk entry must exist
        validate: (formData) => {
          const riskEntries = formData.riskEntries;
          if (!riskEntries || !Array.isArray(riskEntries)) return false;
          
          return riskEntries.some(entry => 
            entry && typeof entry === 'object' && 
            (entry.objectives || entry.risk || entry.riskCategory)
          );
        },
        message: "❌ At least one risk entry is required"
      },
      {
        // Rule 2: Validate each risk entry that has data
        validate: (formData) => {
          const riskEntries = formData.riskEntries;
          if (!riskEntries || !Array.isArray(riskEntries)) return true;
          
          return riskEntries.every((entry, index) => {
            if (!entry || typeof entry !== 'object') return true;
            
            // Check if this entry has any data
            const hasData = Object.values(entry).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty entries
            const requiredFields = ['objectives', 'risk', 'riskCategory'];
            
            return requiredFields.every(field => {
              const fieldValue = entry[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const riskEntries = formData.riskEntries;
          if (!riskEntries || !Array.isArray(riskEntries)) return "❌ Risk entries data is invalid";
          
          const incompleteEntries = [];
          
          riskEntries.forEach((entry, index) => {
            if (!entry || typeof entry !== 'object') return;
            
            // Check if entry has any data
            const hasData = Object.values(entry).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return; // Skip empty entries
            
            // Check required fields
            const requiredFields = [
              { key: 'objectives', label: 'Objectives' },
              { key: 'risk', label: 'Risk' },
              { key: 'riskCategory', label: 'Risk Category' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = entry[field.key];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteEntries.push(`Risk Entry ${index + 1}: Missing ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteEntries.length === 0) return "❌ Risk entry validation failed";
          
          return `❌ Incomplete risk entries:\n${incompleteEntries.map(entry => `• ${entry}`).join('\n')}`;
        }
      },
      {
        // Rule 3: Validate identification date is not in the future
        validate: (formData) => {
          const identificationDate = formData.identificationDate;
          if (!identificationDate) return true;
          
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          const date = new Date(identificationDate);
          return !isNaN(date.getTime()) && date <= today;
        },
        message: (formData) => {
          const identificationDate = formData.identificationDate;
          
          if (!identificationDate) return "❌ Identification date is required";
          
          const date = new Date(identificationDate);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          if (isNaN(date.getTime())) {
            return `❌ Invalid date format: "${identificationDate}". Use YYYY-MM-DD format`;
          }
          
          if (date > today) {
            return "❌ Identification date cannot be in the future";
          }
          
          return "❌ Date validation failed";
        }
      },
      {
        // Rule 4: Validate risk category values
        validate: (formData) => {
          const riskEntries = formData.riskEntries;
          if (!riskEntries || !Array.isArray(riskEntries)) return true;
          
          const validCategories = [
            'Strategic', 'Operational', 'Financial', 'Compliance', 'Reputational',
            'Health & Safety', 'Environmental', 'Technology', 'Human Resources',
            'Project', 'Supply Chain', 'Market', 'Legal', 'Political',
            // Amharic equivalents
            'ስትራቴጂካዊ', 'ኦፕሬሽናል', 'ፋይናንሻል', 'አስፈላጊነት', 'ስም',
            'ጤና እና ደህንነት', 'አካባቢያዊ', 'ቴክኖሎጂ', 'ሰው ኃይል',
            'ፕሮጀክት', 'የአቅራቢ ሰንሰለት', 'ገበያ', 'ህጋዊ', 'ፖለቲካዊ'
          ];
          
          return riskEntries.every(entry => {
            if (!entry || !entry.riskCategory || typeof entry.riskCategory !== 'string') return true;
            
            const category = entry.riskCategory.trim();
            if (category === '') return true;
            
            return validCategories.some(valid => 
              category.toLowerCase() === valid.toLowerCase()
            ) || /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9&]{2,50}$/i.test(category);
          });
        },
        message: (formData) => {
          const riskEntries = formData.riskEntries;
          if (!riskEntries || !Array.isArray(riskEntries)) return "❌ Risk category validation error";
          
          const categoryErrors = [];
          
          riskEntries.forEach((entry, index) => {
            if (!entry || !entry.riskCategory || typeof entry.riskCategory !== 'string') return;
            
            const category = entry.riskCategory.trim();
            if (category === '') return;
            
            if (category.length < 2) {
              categoryErrors.push(`Entry ${index + 1}: Risk category must be at least 2 characters`);
            } else if (category.length > 50) {
              categoryErrors.push(`Entry ${index + 1}: Risk category cannot exceed 50 characters (current: ${category.length})`);
            } else if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9&]{2,50}$/i.test(category)) {
              categoryErrors.push(`Entry ${index + 1}: Invalid characters in risk category: "${category.substring(0, 30)}..."`);
            }
          });
          
          if (categoryErrors.length === 0) return "❌ Risk category validation failed";
          
          return `❌ Invalid risk categories:\n${categoryErrors.map(cat => `• ${cat}`).join('\n')}`;
        }
      },
      {
        // Rule 5: Validate objectives format
        validate: (formData) => {
          const riskEntries = formData.riskEntries;
          if (!riskEntries || !Array.isArray(riskEntries)) return true;
          
          return riskEntries.every(entry => {
            if (!entry || !entry.objectives || typeof entry.objectives !== 'string') return true;
            
            const objectives = entry.objectives.trim();
            if (objectives === '') return true;
            
            // Objectives should be meaningful sentences
            return objectives.length >= 10 && objectives.length <= 500 &&
                   /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&:;'"!?]+$/i.test(objectives);
          });
        },
        message: (formData) => {
          const riskEntries = formData.riskEntries;
          if (!riskEntries || !Array.isArray(riskEntries)) return "❌ Objectives validation error";
          
          const objectiveErrors = [];
          
          riskEntries.forEach((entry, index) => {
            if (!entry || !entry.objectives || typeof entry.objectives !== 'string') return;
            
            const objectives = entry.objectives.trim();
            if (objectives === '') return;
            
            if (objectives.length < 10) {
              objectiveErrors.push(`Entry ${index + 1}: Objectives must be at least 10 characters (current: ${objectives.length})`);
            } else if (objectives.length > 500) {
              objectiveErrors.push(`Entry ${index + 1}: Objectives cannot exceed 500 characters (current: ${objectives.length})`);
            } else if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&:;'"!?]+$/i.test(objectives)) {
              objectiveErrors.push(`Entry ${index + 1}: Invalid characters in objectives: "${objectives.substring(0, 30)}..."`);
            }
          });
          
          if (objectiveErrors.length === 0) return "❌ Objectives validation failed";
          
          return `❌ Invalid objectives:\n${objectiveErrors.map(obj => `• ${obj}`).join('\n')}`;
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      department: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const trimmed = value.trim();
            return trimmed.length >= 2 && trimmed.length <= 100;
          },
          message: (value) => {
            if (!value) return "❌ Department is required";
            
            const trimmed = value.trim();
            if (trimmed.length < 2) {
              return "❌ Department must be at least 2 characters";
            }
            
            if (trimmed.length > 100) {
              return `❌ Department cannot exceed 100 characters (current: ${trimmed.length})`;
            }
            
            return "❌ Department validation failed";
          }
        }
      ],
      identificationDate: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const date = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            return !isNaN(date.getTime()) && date <= today;
          },
          message: (value) => {
            if (!value) return "❌ Identification date is required";
            
            const date = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (isNaN(date.getTime())) {
              return `❌ Invalid date format: "${value}". Use YYYY-MM-DD format`;
            }
            
            if (date > today) {
              return "❌ Identification date cannot be in the future";
            }
            
            return "❌ Date validation failed";
          }
        }
      ],
      riskEntries: [
        {
          // Validate maximum entries
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 100;
          },
          message: (value) => {
            if (value && value.length > 100) {
              return `❌ Maximum 100 risk entries allowed (current: ${value.length})`;
            }
            return "❌ Too many risk entries";
          }
        },
        {
          // Validate risk description
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.risk || typeof entry.risk !== 'string') return true;
              
              const risk = entry.risk.trim();
              if (risk === '') return true;
              
              return risk.length >= 10 && risk.length <= 500;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Risk description validation error";
            
            const riskErrors = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.risk || typeof entry.risk !== 'string') return;
              
              const risk = entry.risk.trim();
              if (risk === '') return;
              
              if (risk.length < 10) {
                riskErrors.push(`Entry ${index + 1}: Risk description must be at least 10 characters (current: ${risk.length})`);
              } else if (risk.length > 500) {
                riskErrors.push(`Entry ${index + 1}: Risk description cannot exceed 500 characters (current: ${risk.length})`);
              }
            });
            
            if (riskErrors.length === 0) return "❌ Risk description validation failed";
            
            return `❌ Invalid risk descriptions:\n${riskErrors.map(risk => `• ${risk}`).join('\n')}`;
          }
        },
        {
          // Validate that at least one complete risk entry exists
          validate: (value) => {
            if (!value || !Array.isArray(value)) return false;
            
            // Check that at least one complete risk entry exists
            return value.some(entry => {
              if (!entry || typeof entry !== 'object') return false;
              
              const requiredFields = ['objectives', 'risk', 'riskCategory'];
              return requiredFields.every(field => 
                entry[field] && 
                typeof entry[field] === 'string' && 
                entry[field].trim() !== ''
              );
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) {
              return "❌ Risk entries data is required";
            }
            
            const completeEntries = value.filter(entry => {
              if (!entry || typeof entry !== 'object') return false;
              
              const requiredFields = ['objectives', 'risk', 'riskCategory'];
              return requiredFields.every(field => 
                entry[field] && 
                typeof entry[field] === 'string' && 
                entry[field].trim() !== ''
              );
            });
            
            if (completeEntries.length === 0) {
              return "❌ At least one complete risk entry is required (Objectives, Risk, Risk Category)";
            }
            
            return "❌ Risk entries completeness validation failed";
          }
        },
        {
          // Validate risk entries have sequential S.N. if provided
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            // Check if all entries have sequential serial numbers
            let hasSerialNumbers = false;
            let allSequential = true;
            let expectedSerial = 1;
            
            for (let i = 0; i < value.length; i++) {
              const entry = value[i];
              if (!entry || typeof entry !== 'object') continue;
              
              const serialNumber = entry.serialNumber;
              if (serialNumber && typeof serialNumber === 'string' && serialNumber.trim() !== '') {
                hasSerialNumbers = true;
                const serialNum = parseInt(serialNumber.trim());
                
                if (!isNaN(serialNum)) {
                  if (serialNum !== expectedSerial) {
                    allSequential = false;
                    break;
                  }
                  expectedSerial++;
                }
              }
            }
            
            // If no serial numbers, that's fine
            if (!hasSerialNumbers) return true;
            
            // If some entries have serial numbers, they should be sequential
            return allSequential;
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Serial number validation error";
            
            let hasSerialNumbers = false;
            const serialErrors = [];
            let expectedSerial = 1;
            
            for (let i = 0; i < value.length; i++) {
              const entry = value[i];
              if (!entry || typeof entry !== 'object') continue;
              
              const serialNumber = entry.serialNumber;
              if (serialNumber && typeof serialNumber === 'string' && serialNumber.trim() !== '') {
                hasSerialNumbers = true;
                const serialNum = parseInt(serialNumber.trim());
                
                if (isNaN(serialNum)) {
                  serialErrors.push(`Entry ${i + 1}: Invalid serial number format: "${serialNumber}"`);
                } else if (serialNum !== expectedSerial) {
                  serialErrors.push(`Entry ${i + 1}: Expected serial number ${expectedSerial}, found ${serialNum}`);
                }
                expectedSerial++;
              }
            }
            
            if (!hasSerialNumbers || serialErrors.length === 0) return "❌ Serial number validation failed";
            
            return `❌ Serial number sequence errors:\n${serialErrors.map(err => `• ${err}`).join('\n')}`;
          }
        }
      ]
    }
  },
  
  sections: [
    {
      rows: [
        {
          type: "f35-header-group",
          fields: [
            { label: "Department:", name: "department" },
            { label: "Date:", name: "identificationDate" }
          ]
        },
        {
          type: "f35-identification-grid",
          name: "riskEntries",
          columns: ["S. N.", "Objectives", "Risk", "Risk Category"]
        }
      ]
    }
  ]
};