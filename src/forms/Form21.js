export const NC_CLEARANCE = {
  formId: 'NC_CLEARANCE',
  formName: 'Non-Conformity Clearance Tracking',
  formType: 'nc-clearance',
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'nc_clearance_items'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one non-conformity must be tracked
        validate: (formData) => {
          const items = formData.nc_clearance_items;
          if (!items || !Array.isArray(items)) return false;
          
          return items.some(item => 
            item && typeof item === 'object' && 
            (item.ncNo || item.deptService || item.ncDescription)
          );
        },
        message: "❌ At least one non-conformity must be tracked"
      },
      {
        // Rule 2: Validate each entry that has data
        validate: (formData) => {
          const items = formData.nc_clearance_items;
          if (!items || !Array.isArray(items)) return true;
          
          return items.every((item, index) => {
            if (!item || typeof item !== 'object') return true;
            
            // Check if this entry has any data
            const hasData = Object.values(item).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty entries
            const requiredFields = ['ncNo', 'deptService', 'ncDescription', 'date', 'result'];
            
            return requiredFields.every(field => {
              const fieldValue = item[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const items = formData.nc_clearance_items;
          if (!items || !Array.isArray(items)) return "❌ Non-conformity items data is invalid";
          
          const incompleteEntries = [];
          
          items.forEach((item, index) => {
            if (!item || typeof item !== 'object') return;
            
            // Check if entry has any data
            const hasData = Object.values(item).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return; // Skip empty entries
            
            // Check required fields
            const requiredFields = [
              { key: 'ncNo', label: 'NC Number' },
              { key: 'deptService', label: 'Department/Service' },
              { key: 'ncDescription', label: 'NC Description' },
              { key: 'date', label: 'Date' },
              { key: 'result', label: 'Result' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = item[field.key];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteEntries.push(`Entry ${index + 1}: Missing ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteEntries.length === 0) return "❌ Non-conformity entry validation failed";
          
          return `❌ Incomplete non-conformity entries:\n${incompleteEntries.map(entry => `• ${entry}`).join('\n')}`;
        }
      },
      {
        // Rule 3: Validate NC number format
        validate: (formData) => {
          const items = formData.nc_clearance_items;
          if (!items || !Array.isArray(items)) return true;
          
          return items.every(item => {
            if (!item || typeof item !== 'object') return true;
            
            const ncNo = item.ncNo;
            if (!ncNo || typeof ncNo !== 'string') return true;
            
            const trimmed = ncNo.trim();
            if (trimmed === '') return true;
            
            // NC number format: NC/2024/001 or similar
            return /^[A-Za-z]{2,4}\/[0-9]{4}\/[0-9]{3,4}$/.test(trimmed) || 
                   /^[A-Za-z0-9./-]{3,20}$/.test(trimmed);
          });
        },
        message: (formData) => {
          const items = formData.nc_clearance_items;
          if (!items || !Array.isArray(items)) return "❌ NC number validation error";
          
          const invalidNCNumbers = [];
          
          items.forEach((item, index) => {
            if (!item || typeof item !== 'object') return;
            
            const ncNo = item.ncNo;
            if (!ncNo || typeof ncNo !== 'string') return;
            
            const trimmed = ncNo.trim();
            if (trimmed === '') return;
            
            if (!/^[A-Za-z]{2,4}\/[0-9]{4}\/[0-9]{3,4}$/.test(trimmed) && 
                !/^[A-Za-z0-9./-]{3,20}$/.test(trimmed)) {
              invalidNCNumbers.push(`Entry ${index + 1}: Invalid NC number "${ncNo}" (valid: NC/2024/001 or alphanumeric with ./-)`);
            }
          });
          
          if (invalidNCNumbers.length === 0) return "❌ NC number validation failed";
          
          return `❌ Invalid NC numbers:\n${invalidNCNumbers.map(nc => `• ${nc}`).join('\n')}`;
        }
      },
      {
        // Rule 4: Validate dates are in correct order
        validate: (formData) => {
          const items = formData.nc_clearance_items;
          if (!items || !Array.isArray(items)) return true;
          
          return items.every(item => {
            if (!item || typeof item !== 'object') return true;
            
            // Check date sequence if all dates are provided
            const dateStr = item.date;
            const rootCauseStartStr = item.rootCauseStart;
            const rootCauseFinishStr = item.rootCauseFinish;
            const dateClosedStr = item.dateClosed;
            
            // Parse dates
            const date = dateStr ? new Date(dateStr) : null;
            const rootCauseStart = rootCauseStartStr ? new Date(rootCauseStartStr) : null;
            const rootCauseFinish = rootCauseFinishStr ? new Date(rootCauseFinishStr) : null;
            const dateClosed = dateClosedStr ? new Date(dateClosedStr) : null;
            
            // Validate date sequence
            if (date && rootCauseStart && rootCauseStart < date) {
              return false; // Root cause start cannot be before NC date
            }
            
            if (rootCauseStart && rootCauseFinish && rootCauseFinish < rootCauseStart) {
              return false; // Finish cannot be before start
            }
            
            if (rootCauseFinish && dateClosed && dateClosed < rootCauseFinish) {
              return false; // Closure cannot be before root cause finish
            }
            
            if (date && dateClosed && dateClosed < date) {
              return false; // Closure cannot be before NC date
            }
            
            return true;
          });
        },
        message: (formData) => {
          const items = formData.nc_clearance_items;
          if (!items || !Array.isArray(items)) return "❌ Date sequence validation error";
          
          const dateErrors = [];
          
          items.forEach((item, index) => {
            if (!item || typeof item !== 'object') return;
            
            const ncNo = item.ncNo || `Entry ${index + 1}`;
            
            // Check date sequence if all dates are provided
            const dateStr = item.date;
            const rootCauseStartStr = item.rootCauseStart;
            const rootCauseFinishStr = item.rootCauseFinish;
            const dateClosedStr = item.dateClosed;
            
            // Parse dates
            const date = dateStr ? new Date(dateStr) : null;
            const rootCauseStart = rootCauseStartStr ? new Date(rootCauseStartStr) : null;
            const rootCauseFinish = rootCauseFinishStr ? new Date(rootCauseFinishStr) : null;
            const dateClosed = dateClosedStr ? new Date(dateClosedStr) : null;
            
            // Check for invalid dates
            if (date && isNaN(date.getTime())) {
              dateErrors.push(`${ncNo}: Invalid date "${dateStr}"`);
            }
            if (rootCauseStart && isNaN(rootCauseStart.getTime())) {
              dateErrors.push(`${ncNo}: Invalid root cause start date "${rootCauseStartStr}"`);
            }
            if (rootCauseFinish && isNaN(rootCauseFinish.getTime())) {
              dateErrors.push(`${ncNo}: Invalid root cause finish date "${rootCauseFinishStr}"`);
            }
            if (dateClosed && isNaN(dateClosed.getTime())) {
              dateErrors.push(`${ncNo}: Invalid closure date "${dateClosedStr}"`);
            }
            
            // Check date sequence
            if (date && rootCauseStart && rootCauseStart < date) {
              dateErrors.push(`${ncNo}: Root cause start (${rootCauseStartStr}) cannot be before NC date (${dateStr})`);
            }
            
            if (rootCauseStart && rootCauseFinish && rootCauseFinish < rootCauseStart) {
              dateErrors.push(`${ncNo}: Root cause finish (${rootCauseFinishStr}) cannot be before start (${rootCauseStartStr})`);
            }
            
            if (rootCauseFinish && dateClosed && dateClosed < rootCauseFinish) {
              dateErrors.push(`${ncNo}: Closure date (${dateClosedStr}) cannot be before root cause finish (${rootCauseFinishStr})`);
            }
            
            if (date && dateClosed && dateClosed < date) {
              dateErrors.push(`${ncNo}: Closure date (${dateClosedStr}) cannot be before NC date (${dateStr})`);
            }
          });
          
          if (dateErrors.length === 0) return "❌ Date sequence validation failed";
          
          return `❌ Invalid date sequences:\n${dateErrors.map(error => `• ${error}`).join('\n')}`;
        }
      },
      {
        // Rule 5: Validate result field contains valid values
        validate: (formData) => {
          const items = formData.nc_clearance_items;
          if (!items || !Array.isArray(items)) return true;
          
          const validResults = ['Open', 'Closed', 'In Progress', 'Pending', 'Resolved', 'Verified', 'Approved'];
          
          return items.every(item => {
            if (!item || typeof item !== 'object') return true;
            
            const result = item.result;
            if (!result || typeof result !== 'string') return true;
            
            const trimmed = result.trim();
            if (trimmed === '') return true;
            
            return validResults.some(valid => 
              trimmed.toLowerCase() === valid.toLowerCase()
            );
          });
        },
        message: (formData) => {
          const items = formData.nc_clearance_items;
          if (!items || !Array.isArray(items)) return "❌ Result validation error";
          
          const validResults = ['Open', 'Closed', 'In Progress', 'Pending', 'Resolved', 'Verified', 'Approved'];
          const invalidResults = [];
          
          items.forEach((item, index) => {
            if (!item || typeof item !== 'object') return;
            
            const result = item.result;
            if (!result || typeof result !== 'string') return;
            
            const trimmed = result.trim();
            if (trimmed === '') return;
            
            const isValid = validResults.some(valid => 
              trimmed.toLowerCase() === valid.toLowerCase()
            );
            
            if (!isValid) {
              invalidResults.push(`Entry ${index + 1}: Invalid result "${result}" (valid: ${validResults.join(', ')})`);
            }
          });
          
          if (invalidResults.length === 0) return "❌ Result validation failed";
          
          return `❌ Invalid results:\n${invalidResults.map(result => `• ${result}`).join('\n')}`;
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      nc_clearance_items: [
        {
          // Validate maximum entries
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 50;
          },
          message: (value, formData) => {
            if (value && value.length > 50) {
              return `❌ Maximum 50 non-conformities allowed (current: ${value.length})`;
            }
            return "❌ Too many non-conformity entries";
          }
        },
        {
          // Validate department/service name format
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(item => {
              if (!item || !item.deptService || typeof item.deptService !== 'string') return true;
              
              const dept = item.deptService.trim();
              if (dept === '') return true;
              
              return dept.length >= 2 && dept.length <= 100 &&
                     /^[A-Za-z0-9\s/&().,-]+$/.test(dept);
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Department/service validation error";
            
            const invalidDepts = [];
            
            value.forEach((item, index) => {
              if (!item || !item.deptService || typeof item.deptService !== 'string') return;
              
              const dept = item.deptService.trim();
              if (dept === '') return;
              
              if (dept.length < 2) {
                invalidDepts.push(`Entry ${index + 1}: Department/service must be at least 2 characters`);
              } else if (dept.length > 100) {
                invalidDepts.push(`Entry ${index + 1}: Department/service cannot exceed 100 characters (current: ${dept.length})`);
              } else if (!/^[A-Za-z0-9\s/&().,-]+$/.test(dept)) {
                invalidDepts.push(`Entry ${index + 1}: Invalid characters in department/service "${dept}"`);
              }
            });
            
            if (invalidDepts.length === 0) return "❌ Department/service validation failed";
            
            return `❌ Invalid departments/services:\n${invalidDepts.map(dept => `• ${dept}`).join('\n')}`;
          }
        },
        {
          // Validate NC description length
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(item => {
              if (!item || !item.ncDescription || typeof item.ncDescription !== 'string') return true;
              return item.ncDescription.trim().length <= 300;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ NC description length error";
            
            const longDescriptions = [];
            
            value.forEach((item, index) => {
              if (item && item.ncDescription && item.ncDescription.trim().length > 300) {
                longDescriptions.push(`Entry ${index + 1}: ${item.ncDescription.trim().length} characters (max: 300)`);
              }
            });
            
            if (longDescriptions.length === 0) return "❌ NC description length validation failed";
            
            return `❌ NC descriptions too long:\n${longDescriptions.map(desc => `• ${desc}`).join('\n')}`;
          }
        },
        {
          // Validate management decision length
          validate: (value, formData) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(item => {
              if (!item || !item.mgmtDecision || typeof item.mgmtDecision !== 'string') return true;
              return item.mgmtDecision.trim().length <= 400;
            });
          },
          message: (value, formData) => {
            if (!value || !Array.isArray(value)) return "❌ Management decision length error";
            
            const longDecisions = [];
            
            value.forEach((item, index) => {
              if (item && item.mgmtDecision && item.mgmtDecision.trim().length > 400) {
                longDecisions.push(`Entry ${index + 1}: ${item.mgmtDecision.trim().length} characters (max: 400)`);
              }
            });
            
            if (longDecisions.length === 0) return "❌ Management decision length validation failed";
            
            return `❌ Management decisions too long:\n${longDecisions.map(decision => `• ${decision}`).join('\n')}`;
          }
        }
      ]
    }
  },
  
  // Existing sections array
  sections: [
    {
      sectionId: "nc_clearance_log",
      rows: [
        {
          type: "dynamic-table-row",
          name: "nc_clearance_items",
          label: "Non-Conformity Clearance Tracking",
          headers: [
            "S/N", 
            "Date", 
            "NC No.", 
            "Dept/ Service", 
            "NC Description", 
            "Root Cause Start Date", 
            "Root Cause Finish Date", 
            "Management Decision", 
            "Result", 
            "Date Closed"
          ],
          columnConfigs: [
            { name: "sn", type: "text", width: "40px" },
            { name: "date", type: "date", width: "120px" },
            { name: "ncNo", type: "text", width: "80px" },
            { name: "deptService", type: "text", width: "120px" },
            { name: "ncDescription", type: "textarea", width: "200px" },
            { name: "rootCauseStart", type: "date", width: "120px" },
            { name: "rootCauseFinish", type: "date", width: "120px" },
            { name: "mgmtDecision", type: "textarea", width: "180px" },
            { name: "result", type: "text", width: "100px" },
            { name: "dateClosed", type: "date", width: "120px" }
          ]
        }
      ]
    }
  ]
};