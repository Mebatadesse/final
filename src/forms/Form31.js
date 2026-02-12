export const COMMUNICATION_PLAN = {
  formId: "FORM_31",
  formName: "Internal and External Communication Work Plan",
  formType: "communication-plan",
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'commPlan'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one communication plan entry must exist
        validate: (formData) => {
          const commPlan = formData.commPlan;
          if (!commPlan || !Array.isArray(commPlan)) return false;
          
          return commPlan.some(entry => 
            entry && typeof entry === 'object' && 
            (entry.targetAudience || entry.whatToCommunicate || entry.modeOfComm)
          );
        },
        message: "❌ At least one communication plan entry is required"
      },
      {
        // Rule 2: Validate each communication plan entry that has data
        validate: (formData) => {
          const commPlan = formData.commPlan;
          if (!commPlan || !Array.isArray(commPlan)) return true;
          
          return commPlan.every((entry, index) => {
            if (!entry || typeof entry !== 'object') return true;
            
            // Check if this entry has any data
            const hasData = Object.values(entry).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return true; // Skip empty entries
            
            // Required fields for non-empty entries
            const requiredFields = ['targetAudience', 'whatToCommunicate', 'modeOfComm', 'responsibility'];
            
            return requiredFields.every(field => {
              const fieldValue = entry[field];
              return fieldValue && 
                     typeof fieldValue === 'string' && 
                     fieldValue.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const commPlan = formData.commPlan;
          if (!commPlan || !Array.isArray(commPlan)) return "❌ Communication plan data is invalid";
          
          const incompleteEntries = [];
          
          commPlan.forEach((entry, index) => {
            if (!entry || typeof entry !== 'object') return;
            
            // Check if entry has any data
            const hasData = Object.values(entry).some(value => 
              value !== null && value !== undefined && 
              (typeof value === 'string' ? value.trim() !== '' : true)
            );
            
            if (!hasData) return; // Skip empty entries
            
            // Check required fields
            const requiredFields = [
              { key: 'targetAudience', label: 'Target Audience' },
              { key: 'whatToCommunicate', label: 'What to Communicate' },
              { key: 'modeOfComm', label: 'Mode of Communication' },
              { key: 'responsibility', label: 'Responsibility' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const fieldValue = entry[field.key];
              if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteEntries.push(`Communication Plan ${index + 1}: Missing ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteEntries.length === 0) return "❌ Communication plan validation failed";
          
          return `❌ Incomplete communication plan entries:\n${incompleteEntries.map(entry => `• ${entry}`).join('\n')}`;
        }
      },
      {
        // Rule 3: Validate target audience categories
        validate: (formData) => {
          const commPlan = formData.commPlan;
          if (!commPlan || !Array.isArray(commPlan)) return true;
          
          return commPlan.every(entry => {
            if (!entry || !entry.targetAudience || typeof entry.targetAudience !== 'string') return true;
            
            const audience = entry.targetAudience.trim();
            if (audience === '') return true;
            
            // Allow custom audiences but validate format
            const audienceParts = audience.split(/[,&]/).map(part => part.trim());
            return audienceParts.every(part => 
              part.length >= 2 && part.length <= 100 &&
              /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&]+$/i.test(part)
            );
          });
        },
        message: (formData) => {
          const commPlan = formData.commPlan;
          if (!commPlan || !Array.isArray(commPlan)) return "❌ Target audience validation error";
          
          const audienceErrors = [];
          
          commPlan.forEach((entry, index) => {
            if (!entry || !entry.targetAudience || typeof entry.targetAudience !== 'string') return;
            
            const audience = entry.targetAudience.trim();
            if (audience === '') return;
            
            const audienceParts = audience.split(/[,&]/).map(part => part.trim());
            
            audienceParts.forEach((part, partIndex) => {
              if (part.length < 2) {
                audienceErrors.push(`Plan ${index + 1}, Audience ${partIndex + 1}: Audience must be at least 2 characters`);
              } else if (part.length > 100) {
                audienceErrors.push(`Plan ${index + 1}, Audience ${partIndex + 1}: Audience cannot exceed 100 characters (current: ${part.length})`);
              } else if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&]+$/i.test(part)) {
                audienceErrors.push(`Plan ${index + 1}, Audience ${partIndex + 1}: Invalid characters in audience: "${part}"`);
              }
            });
          });
          
          if (audienceErrors.length === 0) return "❌ Target audience validation failed";
          
          return `❌ Invalid target audiences:\n${audienceErrors.map(error => `• ${error}`).join('\n')}`;
        }
      },
      {
        // Rule 4: Validate communication modes
        validate: (formData) => {
          const commPlan = formData.commPlan;
          if (!commPlan || !Array.isArray(commPlan)) return true;
          
          return commPlan.every(entry => {
            if (!entry || !entry.modeOfComm || typeof entry.modeOfComm !== 'string') return true;
            
            const mode = entry.modeOfComm.trim();
            if (mode === '') return true;
            
            // Allow multiple modes separated by commas
            const modeParts = mode.split(/[,&/]/).map(part => part.trim());
            return modeParts.every(part => 
              part.length >= 2 && part.length <= 50 &&
              /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-/&]+$/i.test(part)
            );
          });
        },
        message: (formData) => {
          const commPlan = formData.commPlan;
          if (!commPlan || !Array.isArray(commPlan)) return "❌ Communication mode validation error";
          
          const modeErrors = [];
          
          commPlan.forEach((entry, index) => {
            if (!entry || !entry.modeOfComm || typeof entry.modeOfComm !== 'string') return;
            
            const mode = entry.modeOfComm.trim();
            if (mode === '') return;
            
            const modeParts = mode.split(/[,&/]/).map(part => part.trim());
            
            modeParts.forEach((part, partIndex) => {
              if (part.length < 2) {
                modeErrors.push(`Plan ${index + 1}, Mode ${partIndex + 1}: Mode must be at least 2 characters`);
              } else if (part.length > 50) {
                modeErrors.push(`Plan ${index + 1}, Mode ${partIndex + 1}: Mode cannot exceed 50 characters (current: ${part.length})`);
              } else if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-/&]+$/i.test(part)) {
                modeErrors.push(`Plan ${index + 1}, Mode ${partIndex + 1}: Invalid characters in mode: "${part}"`);
              }
            });
          });
          
          if (modeErrors.length === 0) return "❌ Communication mode validation failed";
          
          return `❌ Invalid communication modes:\n${modeErrors.map(error => `• ${error}`).join('\n')}`;
        }
      },
      {
        // Rule 5: Validate "when" field format if provided
        validate: (formData) => {
          const commPlan = formData.commPlan;
          if (!commPlan || !Array.isArray(commPlan)) return true;
          
          return commPlan.every(entry => {
            if (!entry || !entry.when || typeof entry.when !== 'string') return true;
            
            const when = entry.when.trim();
            if (when === '') return true;
            
            // Accept various date/time formats
            const dateFormats = [
              // Specific dates
              /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD
              /^\d{2}\/\d{2}\/\d{4}$/, // MM/DD/YYYY
              // Relative times
              /^(Weekly|Monthly|Quarterly|Annually|Bi-weekly|Bi-monthly)$/i,
              /^(Every Monday|Every Tuesday|Every Wednesday|Every Thursday|Every Friday|Every Saturday|Every Sunday)$/i,
              // Frequency
              /^(Daily|Weekly|Monthly|Quarterly|Yearly|As needed|Ongoing|Ad hoc)$/i,
              // Date ranges
              /^\d{4}-\d{2}-\d{2} to \d{4}-\d{2}-\d{2}$/,
              // Amharic formats
              /^[\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F\s\d\-.,]+$/i
            ];
            
            return dateFormats.some(format => format.test(when)) || 
                   when.length >= 2 || when.length <= 100;
          });
        },
        message: (formData) => {
          const commPlan = formData.commPlan;
          if (!commPlan || !Array.isArray(commPlan)) return "❌ Timing validation error";
          
          const timingErrors = [];
          
          commPlan.forEach((entry, index) => {
            if (!entry || !entry.when || typeof entry.when !== 'string') return;
            
            const when = entry.when.trim();
            if (when === '') return;
            
            if (when.length < 2) {
              timingErrors.push(`Plan ${index + 1}: Timing description must be at least 2 characters`);
            } else if (when.length > 100) {
              timingErrors.push(`Plan ${index + 1}: Timing description cannot exceed 100 characters (current: ${when.length})`);
            }
          });
          
          if (timingErrors.length === 0) return "❌ Timing validation failed";
          
          return `❌ Invalid timing descriptions:\n${timingErrors.map(error => `• ${error}`).join('\n')}`;
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      commPlan: [
        {
          // Validate maximum entries
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            return value.length <= 50;
          },
          message: (value) => {
            if (value && value.length > 50) {
              return `❌ Maximum 50 communication plan entries allowed (current: ${value.length})`;
            }
            return "❌ Too many communication plan entries";
          }
        },
        {
          // Validate what to communicate field
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.whatToCommunicate || typeof entry.whatToCommunicate !== 'string') return true;
              
              const content = entry.whatToCommunicate.trim();
              if (content === '') return true;
              
              return content.length >= 10 && content.length <= 500;
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Communication content validation error";
            
            const contentErrors = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.whatToCommunicate || typeof entry.whatToCommunicate !== 'string') return;
              
              const content = entry.whatToCommunicate.trim();
              if (content === '') return;
              
              if (content.length < 10) {
                contentErrors.push(`Plan ${index + 1}: Communication content must be at least 10 characters (current: ${content.length})`);
              } else if (content.length > 500) {
                contentErrors.push(`Plan ${index + 1}: Communication content cannot exceed 500 characters (current: ${content.length})`);
              }
            });
            
            if (contentErrors.length === 0) return "❌ Communication content validation failed";
            
            return `❌ Invalid communication content:\n${contentErrors.map(error => `• ${error}`).join('\n')}`;
          }
        },
        {
          // Validate responsibility field
          validate: (value) => {
            if (!value || !Array.isArray(value)) return true;
            
            return value.every(entry => {
              if (!entry || !entry.responsibility || typeof entry.responsibility !== 'string') return true;
              
              const responsibility = entry.responsibility.trim();
              if (responsibility === '') return true;
              
              return responsibility.length >= 2 && responsibility.length <= 100 &&
                     /^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&]+$/i.test(responsibility);
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) return "❌ Responsibility validation error";
            
            const responsibilityErrors = [];
            
            value.forEach((entry, index) => {
              if (!entry || !entry.responsibility || typeof entry.responsibility !== 'string') return;
              
              const responsibility = entry.responsibility.trim();
              if (responsibility === '') return;
              
              if (responsibility.length < 2) {
                responsibilityErrors.push(`Plan ${index + 1}: Responsibility must be at least 2 characters`);
              } else if (responsibility.length > 100) {
                responsibilityErrors.push(`Plan ${index + 1}: Responsibility cannot exceed 100 characters (current: ${responsibility.length})`);
              } else if (!/^[A-Za-z\s\u1200-\u135A\u1360-\u1368\u1369-\u137C\u1380-\u1399\u2D80-\u2DDF\uAB00-\uAB2F0-9().,\-&]+$/i.test(responsibility)) {
                responsibilityErrors.push(`Plan ${index + 1}: Invalid characters in responsibility: "${responsibility.substring(0, 30)}..."`);
              }
            });
            
            if (responsibilityErrors.length === 0) return "❌ Responsibility validation failed";
            
            return `❌ Invalid responsibility entries:\n${responsibilityErrors.map(error => `• ${error}`).join('\n')}`;
          }
        },
        {
          // Validate overall plan completeness
          validate: (value) => {
            if (!value || !Array.isArray(value)) return false;
            
            // Check that at least one complete plan exists
            return value.some(entry => {
              if (!entry || typeof entry !== 'object') return false;
              
              const requiredFields = ['targetAudience', 'whatToCommunicate', 'modeOfComm', 'responsibility'];
              return requiredFields.every(field => 
                entry[field] && 
                typeof entry[field] === 'string' && 
                entry[field].trim() !== ''
              );
            });
          },
          message: (value) => {
            if (!value || !Array.isArray(value)) {
              return "❌ Communication plan data is required";
            }
            
            const completeEntries = value.filter(entry => {
              if (!entry || typeof entry !== 'object') return false;
              
              const requiredFields = ['targetAudience', 'whatToCommunicate', 'modeOfComm', 'responsibility'];
              return requiredFields.every(field => 
                entry[field] && 
                typeof entry[field] === 'string' && 
                entry[field].trim() !== ''
              );
            });
            
            if (completeEntries.length === 0) {
              return "❌ At least one complete communication plan entry is required (Target Audience, What to Communicate, Mode of Communication, and Responsibility)";
            }
            
            return "❌ Communication plan completeness validation failed";
          }
        }
      ]
    }
  },
  
  sections: [
    {
      sectionTitle: "INTERNAL AND EXTERNAL COMMUNICATION WORK PLAN",
      rows: [
        {
          type: "communication-plan-table",
          name: "commPlan",
          fields: ["targetAudience", "whatToCommunicate", "modeOfComm", "when", "responsibility"],
          headers: ["Target Audience", "What to Communicate", "Mode of Communication", "When", "Responsibility"]
        }
      ]
    }
  ]
};