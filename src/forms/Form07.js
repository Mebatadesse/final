export const ACCESS_AUTHORIZATION = {
  formId: 'ACCESS_AUTHORIZATION',
  formName: 'Access Authorization Form',
  formType: 'authorization',
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'companyName', 'requesterName', 'department', 'purposeAccess', 'authorizationTable'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one row in authorization table must be filled
        validate: (formData) => {
          const authTable = formData.authorizationTable;
          if (!authTable || !Array.isArray(authTable)) return false;
          
          return authTable.some(row => {
            if (!row || typeof row !== 'object') return false;
            
            // Check if any field in the row has data
            return Object.values(row).some(value => 
              value && typeof value === 'string' && value.trim() !== ''
            );
          });
        },
        message: "❌ At least one authorization record must be filled in the table"
      },
      {
        // Rule 2: Validate company name format
        field: 'companyName',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          return value.trim().length >= 2 && value.trim().length <= 100;
        },
        message: (value) => {
          if (!value || value.trim().length < 2) {
            return "❌ Company name must be at least 2 characters";
          }
          if (value.trim().length > 100) {
            return `❌ Company name cannot exceed 100 characters (current: ${value.trim().length})`;
          }
          return "❌ Company name validation failed";
        }
      },
      {
        // Rule 3: Validate requester name
        field: 'requesterName',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          return value.trim().length >= 2 && value.trim().length <= 100;
        },
        message: (value) => {
          if (!value || value.trim().length < 2) {
            return "❌ Requester name must be at least 2 characters";
          }
          if (value.trim().length > 100) {
            return `❌ Requester name cannot exceed 100 characters (current: ${value.trim().length})`;
          }
          return "❌ Requester name validation failed";
        }
      },
      {
        // Rule 4: Validate department
        field: 'department',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          return value.trim().length >= 2 && value.trim().length <= 100;
        },
        message: (value) => {
          if (!value || value.trim().length < 2) {
            return "❌ Department must be at least 2 characters";
          }
          if (value.trim().length > 100) {
            return `❌ Department cannot exceed 100 characters (current: ${value.trim().length})`;
          }
          return "❌ Department validation failed";
        }
      },
      {
        // Rule 5: Validate purpose of access
        field: 'purposeAccess',
        validate: (value) => {
          if (!value || typeof value !== 'string') return false;
          return value.trim().length >= 10 && value.trim().length <= 500;
        },
        message: (value) => {
          if (!value || value.trim().length < 10) {
            return "❌ Purpose of access must be at least 10 characters";
          }
          if (value.trim().length > 500) {
            return `❌ Purpose of access cannot exceed 500 characters (current: ${value.trim().length})`;
          }
          return "❌ Purpose of access validation failed";
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      companyName: [
        {
          validate: (value) => {
            if (!value) return true;
            return /^[A-Za-z0-9\s&.,-]+$/.test(value.trim());
          },
          message: "❌ Company name can only contain letters, numbers, spaces, &, ., ,, -"
        }
      ],
      requesterName: [
        {
          validate: (value) => {
            if (!value) return true;
            return /^[A-Za-z\s.-]+$/.test(value.trim());
          },
          message: "❌ Requester name can only contain letters, spaces, ., -"
        }
      ],
      department: [
        {
          validate: (value) => {
            if (!value) return true;
            return /^[A-Za-z0-9\s&.,-]+$/.test(value.trim());
          },
          message: "❌ Department can only contain letters, numbers, spaces, &, ., ,, -"
        }
      ],
      authorizationTable: [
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
              const requiredFields = ['accessControlledRecords', 'reasonsForAccess', 'location', 'authorizedPersons'];
              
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
              return "❌ Authorization table is empty";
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
              const requiredFields = ['accessControlledRecords', 'reasonsForAccess', 'location', 'authorizedPersons'];
              
              const fieldLabels = {
                'accessControlledRecords': 'Access Controlled Records',
                'reasonsForAccess': 'Reasons for Access Controlled',
                'location': 'Location',
                'authorizedPersons': 'Authorized Persons'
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
              return "❌ All filled rows must be complete";
            }
            
            return `❌ Incomplete authorization records:\n${incompleteRows.map(row => `• ${row}`).join('\n')}`;
          }
        },
        {
          // Validate field lengths
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(row => {
              if (!row || typeof row !== 'object') return true;
              
              const fieldLimits = {
                'accessControlledRecords': 200,
                'reasonsForAccess': 300,
                'location': 100,
                'authorizedPersons': 200
              };
              
              return Object.entries(fieldLimits).every(([field, limit]) => {
                if (!row[field]) return true;
                return row[field].length <= limit;
              });
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Field length validation error";
            
            const lengthErrors = [];
            const fieldLabels = {
              'accessControlledRecords': 'Access Controlled Records',
              'reasonsForAccess': 'Reasons for Access Controlled',
              'location': 'Location',
              'authorizedPersons': 'Authorized Persons'
            };
            const fieldLimits = {
              'accessControlledRecords': 200,
              'reasonsForAccess': 300,
              'location': 100,
              'authorizedPersons': 200
            };
            
            value.forEach((row, index) => {
              if (!row || typeof row !== 'object') return;
              
              Object.entries(fieldLimits).forEach(([field, limit]) => {
                if (row[field] && row[field].length > limit) {
                  lengthErrors.push(`Row ${index + 1}: ${fieldLabels[field]} - ${row[field].length} chars (max: ${limit})`);
                }
              });
            });
            
            if (lengthErrors.length === 0) return "❌ Field length validation failed";
            
            return `❌ Field length errors:\n${lengthErrors.map(error => `• ${error}`).join('\n')}`;
          }
        },
        {
          // Validate authorized persons format
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(row => {
              if (!row || !row.authorizedPersons || row.authorizedPersons.trim() === '') return true;
              const persons = row.authorizedPersons.split(/[,\n]/).map(p => p.trim()).filter(p => p !== '');
              return persons.every(person => /^[A-Za-z\s.-]+$/.test(person));
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Authorized persons validation error";
            
            const invalidPersons = [];
            
            value.forEach((row, index) => {
              if (row && row.authorizedPersons && row.authorizedPersons.trim() !== '') {
                const persons = row.authorizedPersons.split(/[,\n]/).map(p => p.trim()).filter(p => p !== '');
                persons.forEach(person => {
                  if (!/^[A-Za-z\s.-]+$/.test(person)) {
                    invalidPersons.push(`Row ${index + 1}: "${person}"`);
                  }
                });
              }
            });
            
            if (invalidPersons.length === 0) return "❌ Invalid authorized persons";
            
            return `❌ Invalid authorized persons (letters, spaces, ., - only):\n${invalidPersons.map(row => `• ${row}`).join('\n')}`;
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
          type: "grid-row",
          cells: [
            { label: "Company Name:", name: "companyName", type: "text", placeholder: "Enter company name" },
            { label: "Requester Name:", name: "requesterName", type: "text", placeholder: "Enter requester name" }
          ]
        },
        {
          type: "grid-row",
          cells: [
            { label: "Department:", name: "department", type: "text", placeholder: "Enter department" },
            { label: "Purpose of Access:", name: "purposeAccess", type: "textarea", placeholder: "Enter purpose" }
          ]
        },
        {
          type: "auth-table",
          name: "authorizationTable",
          headers: ["S. N", "Access Controlled Records", "Reasons for Access Controlled", "Location", "Authorized Persons"],
          rowCount: 5
        }
      ]
    }
  ]
};