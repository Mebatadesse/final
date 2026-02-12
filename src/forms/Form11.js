export const DISCIPLINARY_CHARGE = {
  formId: 'DISCIPLINARY_CHARGE',
  formName: 'Disciplinary Case Submission Form',
  formType: 'disciplinary',
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'disciplinary_case'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: At least one disciplinary case must be submitted
        validate: (formData) => {
          const disciplinaryData = formData.disciplinary_case;
          if (!disciplinaryData || typeof disciplinaryData !== 'object') return false;
          
          // Check if any required field has data
          const requiredSections = [
            'employeeInfo', 'charges', 'evidence', 'hearings', 'decision'
          ];
          
          return requiredSections.some(section => {
            const sectionData = disciplinaryData[section];
            if (!sectionData || typeof sectionData !== 'object') return false;
            
            // Check for any non-empty fields in the section
            return Object.values(sectionData).some(value => {
              if (Array.isArray(value)) {
                return value.length > 0 && value.some(item => 
                  item && typeof item === 'object' && 
                  Object.values(item).some(v => v && v.toString().trim() !== '')
                );
              }
              return value && value.toString().trim() !== '';
            });
          });
        },
        message: "❌ At least one disciplinary case section must be completed"
      },
      {
        // Rule 2: Validate employee information
        validate: (formData) => {
          const disciplinaryData = formData.disciplinary_case;
          if (!disciplinaryData || typeof disciplinaryData !== 'object') return true;
          
          const employeeInfo = disciplinaryData.employeeInfo;
          if (!employeeInfo || typeof employeeInfo !== 'object') return true;
          
          // Check if any employee info is provided
          const hasEmployeeData = Object.values(employeeInfo).some(value => 
            value && value.toString().trim() !== ''
          );
          
          if (!hasEmployeeData) return true; // Skip if no employee data
          
          // Required employee fields if any data is present
          const requiredFields = [
            'employeeName', 'employeeId', 'position', 'department'
          ];
          
          return requiredFields.every(field => {
            const value = employeeInfo[field];
            return value && typeof value === 'string' && value.trim() !== '';
          });
        },
        message: (formData) => {
          const disciplinaryData = formData.disciplinary_case;
          if (!disciplinaryData || typeof disciplinaryData !== 'object') return "❌ Employee information validation error";
          
          const employeeInfo = disciplinaryData.employeeInfo;
          if (!employeeInfo || typeof employeeInfo !== 'object') return "❌ Employee information section is incomplete";
          
          const missingFields = [];
          const requiredFields = [
            { key: 'employeeName', label: 'Employee Name' },
            { key: 'employeeId', label: 'Employee ID' },
            { key: 'position', label: 'Position/Title' },
            { key: 'department', label: 'Department' }
          ];
          
          requiredFields.forEach(field => {
            const value = employeeInfo[field.key];
            if (!value || typeof value !== 'string' || value.trim() === '') {
              missingFields.push(field.label);
            }
          });
          
          if (missingFields.length === 0) return "❌ Employee information validation failed";
          
          return `❌ Missing required employee information: ${missingFields.join(', ')}`;
        }
      },
      {
        // Rule 3: Validate charges section
        validate: (formData) => {
          const disciplinaryData = formData.disciplinary_case;
          if (!disciplinaryData || typeof disciplinaryData !== 'object') return true;
          
          const charges = disciplinaryData.charges;
          if (!charges || !Array.isArray(charges)) return true;
          
          // Check if any charges exist
          if (charges.length === 0) return true;
          
          return charges.every((charge, index) => {
            if (!charge || typeof charge !== 'object') return false;
            
            // Required charge fields
            const requiredFields = [
              'chargeDescription', 'regulationViolated', 'dateOfIncident'
            ];
            
            return requiredFields.every(field => {
              const value = charge[field];
              return value && typeof value === 'string' && value.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const disciplinaryData = formData.disciplinary_case;
          if (!disciplinaryData || typeof disciplinaryData !== 'object') return "❌ Charges validation error";
          
          const charges = disciplinaryData.charges;
          if (!charges || !Array.isArray(charges) || charges.length === 0) {
            return "❌ At least one charge must be specified";
          }
          
          const incompleteCharges = [];
          
          charges.forEach((charge, index) => {
            if (!charge || typeof charge !== 'object') {
              incompleteCharges.push(`Charge ${index + 1}: Invalid data structure`);
              return;
            }
            
            const requiredFields = [
              { key: 'chargeDescription', label: 'Charge Description' },
              { key: 'regulationViolated', label: 'Regulation Violated' },
              { key: 'dateOfIncident', label: 'Date of Incident' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const value = charge[field.key];
              if (!value || typeof value !== 'string' || value.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteCharges.push(`Charge ${index + 1}: Missing ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteCharges.length === 0) return "❌ Charges validation failed";
          
          return `❌ Incomplete charges:\n${incompleteCharges.map(charge => `• ${charge}`).join('\n')}`;
        }
      },
      {
        // Rule 4: Validate evidence section
        validate: (formData) => {
          const disciplinaryData = formData.disciplinary_case;
          if (!disciplinaryData || typeof disciplinaryData !== 'object') return true;
          
          const evidence = disciplinaryData.evidence;
          if (!evidence || !Array.isArray(evidence)) return true;
          
          // Check if any evidence exists
          if (evidence.length === 0) return true;
          
          return evidence.every((item, index) => {
            if (!item || typeof item !== 'object') return false;
            
            // Required evidence fields
            const requiredFields = ['evidenceType', 'description'];
            
            return requiredFields.every(field => {
              const value = item[field];
              return value && typeof value === 'string' && value.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const disciplinaryData = formData.disciplinary_case;
          if (!disciplinaryData || typeof disciplinaryData !== 'object') return "❌ Evidence validation error";
          
          const evidence = disciplinaryData.evidence;
          if (!evidence || !Array.isArray(evidence)) return "❌ Evidence section is invalid";
          
          const incompleteEvidence = [];
          
          evidence.forEach((item, index) => {
            if (!item || typeof item !== 'object') {
              incompleteEvidence.push(`Evidence Item ${index + 1}: Invalid data structure`);
              return;
            }
            
            const requiredFields = [
              { key: 'evidenceType', label: 'Type of Evidence' },
              { key: 'description', label: 'Description' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const value = item[field.key];
              if (!value || typeof value !== 'string' || value.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteEvidence.push(`Evidence Item ${index + 1}: Missing ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteEvidence.length === 0) return "❌ Evidence validation failed";
          
          return `❌ Incomplete evidence:\n${incompleteEvidence.map(evidence => `• ${evidence}`).join('\n')}`;
        }
      },
      {
        // Rule 5: Validate hearings section
        validate: (formData) => {
          const disciplinaryData = formData.disciplinary_case;
          if (!disciplinaryData || typeof disciplinaryData !== 'object') return true;
          
          const hearings = disciplinaryData.hearings;
          if (!hearings || !Array.isArray(hearings)) return true;
          
          // Check if any hearings exist
          if (hearings.length === 0) return true;
          
          return hearings.every((hearing, index) => {
            if (!hearing || typeof hearing !== 'object') return false;
            
            // Required hearing fields
            const requiredFields = ['hearingDate', 'venue', 'panelMembers'];
            
            return requiredFields.every(field => {
              const value = hearing[field];
              return value && typeof value === 'string' && value.trim() !== '';
            });
          });
        },
        message: (formData) => {
          const disciplinaryData = formData.disciplinary_case;
          if (!disciplinaryData || typeof disciplinaryData !== 'object') return "❌ Hearings validation error";
          
          const hearings = disciplinaryData.hearings;
          if (!hearings || !Array.isArray(hearings)) return "❌ Hearings section is invalid";
          
          const incompleteHearings = [];
          
          hearings.forEach((hearing, index) => {
            if (!hearing || typeof hearing !== 'object') {
              incompleteHearings.push(`Hearing ${index + 1}: Invalid data structure`);
              return;
            }
            
            const requiredFields = [
              { key: 'hearingDate', label: 'Hearing Date' },
              { key: 'venue', label: 'Venue' },
              { key: 'panelMembers', label: 'Panel Members' }
            ];
            
            const missingFields = [];
            
            requiredFields.forEach(field => {
              const value = hearing[field.key];
              if (!value || typeof value !== 'string' || value.trim() === '') {
                missingFields.push(field.label);
              }
            });
            
            if (missingFields.length > 0) {
              incompleteHearings.push(`Hearing ${index + 1}: Missing ${missingFields.join(', ')}`);
            }
          });
          
          if (incompleteHearings.length === 0) return "❌ Hearings validation failed";
          
          return `❌ Incomplete hearing records:\n${incompleteHearings.map(hearing => `• ${hearing}`).join('\n')}`;
        }
      },
      {
        // Rule 6: Validate decision section
        validate: (formData) => {
          const disciplinaryData = formData.disciplinary_case;
          if (!disciplinaryData || typeof disciplinaryData !== 'object') return true;
          
          const decision = disciplinaryData.decision;
          if (!decision || typeof decision !== 'object') return true;
          
          // Check if any decision data exists
          const hasDecisionData = Object.values(decision).some(value => 
            value && value.toString().trim() !== ''
          );
          
          if (!hasDecisionData) return true;
          
          // Required decision fields if any data is present
          const requiredFields = ['decision', 'effectiveDate', 'authorizedBy'];
          
          return requiredFields.every(field => {
            const value = decision[field];
            return value && typeof value === 'string' && value.trim() !== '';
          });
        },
        message: (formData) => {
          const disciplinaryData = formData.disciplinary_case;
          if (!disciplinaryData || typeof disciplinaryData !== 'object') return "❌ Decision validation error";
          
          const decision = disciplinaryData.decision;
          if (!decision || typeof decision !== 'object') return "❌ Decision section is incomplete";
          
          const missingFields = [];
          const requiredFields = [
            { key: 'decision', label: 'Decision/Ruling' },
            { key: 'effectiveDate', label: 'Effective Date' },
            { key: 'authorizedBy', label: 'Authorized By' }
          ];
          
          requiredFields.forEach(field => {
            const value = decision[field.key];
            if (!value || typeof value !== 'string' || value.trim() === '') {
              missingFields.push(field.label);
            }
          });
          
          if (missingFields.length === 0) return "❌ Decision validation failed";
          
          return `❌ Missing required decision information: ${missingFields.join(', ')}`;
        }
      },
      {
        // Rule 7: Validate date formats and logic
        validate: (formData) => {
          const disciplinaryData = formData.disciplinary_case;
          if (!disciplinaryData || typeof disciplinaryData !== 'object') return true;
          
          // Check incident dates are not in future
          if (disciplinaryData.charges && Array.isArray(disciplinaryData.charges)) {
            const today = new Date();
            today.setHours(23, 59, 59, 999);
            
            for (const charge of disciplinaryData.charges) {
              if (charge && charge.dateOfIncident) {
                const incidentDate = new Date(charge.dateOfIncident);
                if (isNaN(incidentDate.getTime())) return false;
                if (incidentDate > today) return false;
              }
            }
          }
          
          // Check hearing dates are valid and not before incident dates
          if (disciplinaryData.hearings && Array.isArray(disciplinaryData.hearings) &&
              disciplinaryData.charges && Array.isArray(disciplinaryData.charges)) {
            
            const incidentDates = disciplinaryData.charges
              .filter(charge => charge && charge.dateOfIncident)
              .map(charge => new Date(charge.dateOfIncident));
            
            if (incidentDates.length > 0) {
              const earliestIncident = new Date(Math.min(...incidentDates.map(d => d.getTime())));
              
              for (const hearing of disciplinaryData.hearings) {
                if (hearing && hearing.hearingDate) {
                  const hearingDate = new Date(hearing.hearingDate);
                  if (isNaN(hearingDate.getTime())) return false;
                  
                  // Hearing should not be before incident
                  if (hearingDate < earliestIncident) return false;
                }
              }
            }
          }
          
          // Check decision effective date is not before hearing dates
          if (disciplinaryData.decision && disciplinaryData.decision.effectiveDate &&
              disciplinaryData.hearings && Array.isArray(disciplinaryData.hearings)) {
            
            const decisionDate = new Date(disciplinaryData.decision.effectiveDate);
            if (isNaN(decisionDate.getTime())) return false;
            
            const hearingDates = disciplinaryData.hearings
              .filter(hearing => hearing && hearing.hearingDate)
              .map(hearing => new Date(hearing.hearingDate));
            
            if (hearingDates.length > 0) {
              const latestHearing = new Date(Math.max(...hearingDates.map(d => d.getTime())));
              
              // Decision effective date should not be before last hearing
              if (decisionDate < latestHearing) return false;
            }
          }
          
          return true;
        },
        message: (formData) => {
          const disciplinaryData = formData.disciplinary_case;
          if (!disciplinaryData || typeof disciplinaryData !== 'object') return "❌ Date validation error";
          
          const dateErrors = [];
          const today = new Date();
          today.setHours(23, 59, 59, 999);
          
          // Check incident dates
          if (disciplinaryData.charges && Array.isArray(disciplinaryData.charges)) {
            disciplinaryData.charges.forEach((charge, index) => {
              if (charge && charge.dateOfIncident) {
                const incidentDate = new Date(charge.dateOfIncident);
                
                if (isNaN(incidentDate.getTime())) {
                  dateErrors.push(`Charge ${index + 1}: Invalid incident date "${charge.dateOfIncident}"`);
                } else if (incidentDate > today) {
                  dateErrors.push(`Charge ${index + 1}: Incident date cannot be in the future "${charge.dateOfIncident}"`);
                }
              }
            });
          }
          
          // Check hearing dates are not before incidents
          if (disciplinaryData.hearings && Array.isArray(disciplinaryData.hearings) &&
              disciplinaryData.charges && Array.isArray(disciplinaryData.charges)) {
            
            const incidentDates = disciplinaryData.charges
              .filter(charge => charge && charge.dateOfIncident)
              .map(charge => new Date(charge.dateOfIncident));
            
            if (incidentDates.length > 0) {
              const earliestIncident = new Date(Math.min(...incidentDates.map(d => d.getTime())));
              
              disciplinaryData.hearings.forEach((hearing, index) => {
                if (hearing && hearing.hearingDate) {
                  const hearingDate = new Date(hearing.hearingDate);
                  
                  if (isNaN(hearingDate.getTime())) {
                    dateErrors.push(`Hearing ${index + 1}: Invalid date "${hearing.hearingDate}"`);
                  } else if (hearingDate < earliestIncident) {
                    dateErrors.push(`Hearing ${index + 1}: Hearing date cannot be before earliest incident date`);
                  }
                }
              });
            }
          }
          
          // Check decision effective date
          if (disciplinaryData.decision && disciplinaryData.decision.effectiveDate) {
            const decisionDate = new Date(disciplinaryData.decision.effectiveDate);
            
            if (isNaN(decisionDate.getTime())) {
              dateErrors.push(`Decision: Invalid effective date "${disciplinaryData.decision.effectiveDate}"`);
            } else if (decisionDate < today) {
              // Warning but not error - decision can be retroactive
              console.warn("Decision effective date is in the past");
            }
          }
          
          if (dateErrors.length === 0) return "❌ Date validation failed";
          
          return `❌ Date validation errors:\n${dateErrors.map(error => `• ${error}`).join('\n')}`;
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      disciplinary_case: [
        {
          // Validate maximum number of charges
          validate: (value, formData) => {
            if (!value || typeof value !== 'object') return true;
            const charges = value.charges;
            return !charges || !Array.isArray(charges) || charges.length <= 10;
          },
          message: (value, formData) => {
            if (value && value.charges && value.charges.length > 10) {
              return `❌ Maximum 10 charges allowed (current: ${value.charges.length})`;
            }
            return "❌ Too many charges";
          }
        },
        {
          // Validate maximum number of evidence items
          validate: (value, formData) => {
            if (!value || typeof value !== 'object') return true;
            const evidence = value.evidence;
            return !evidence || !Array.isArray(evidence) || evidence.length <= 20;
          },
          message: (value, formData) => {
            if (value && value.evidence && value.evidence.length > 20) {
              return `❌ Maximum 20 evidence items allowed (current: ${value.evidence.length})`;
            }
            return "❌ Too many evidence items";
          }
        },
        {
          // Validate maximum number of hearings
          validate: (value, formData) => {
            if (!value || typeof value !== 'object') return true;
            const hearings = value.hearings;
            return !hearings || !Array.isArray(hearings) || hearings.length <= 5;
          },
          message: (value, formData) => {
            if (value && value.hearings && value.hearings.length > 5) {
              return `❌ Maximum 5 hearings allowed (current: ${value.hearings.length})`;
            }
            return "❌ Too many hearings";
          }
        },
        {
          // Validate charge description length
          validate: (value, formData) => {
            if (!value || typeof value !== 'object') return true;
            const charges = value.charges;
            if (!charges || !Array.isArray(charges)) return true;
            
            return charges.every(charge => {
              if (!charge || !charge.chargeDescription) return true;
              return charge.chargeDescription.length <= 1000;
            });
          },
          message: (value, formData) => {
            if (!value || typeof value !== 'object') return "❌ Charge description validation error";
            
            const longDescriptions = [];
            
            if (value.charges && Array.isArray(value.charges)) {
              value.charges.forEach((charge, index) => {
                if (charge && charge.chargeDescription && charge.chargeDescription.length > 1000) {
                  longDescriptions.push(`Charge ${index + 1}: ${charge.chargeDescription.length} characters (max: 1000)`);
                }
              });
            }
            
            if (longDescriptions.length === 0) return "❌ Charge description validation failed";
            
            return `❌ Charge descriptions too long:\n${longDescriptions.map(desc => `• ${desc}`).join('\n')}`;
          }
        },
        {
          // Validate decision/ruling length
          validate: (value, formData) => {
            if (!value || typeof value !== 'object') return true;
            const decision = value.decision;
            if (!decision || typeof decision !== 'object') return true;
            
            return !decision.decision || decision.decision.length <= 2000;
          },
          message: (value, formData) => {
            if (value && value.decision && value.decision.decision && value.decision.decision.length > 2000) {
              return `❌ Decision/ruling too long: ${value.decision.decision.length} characters (max: 2000)`;
            }
            return "❌ Decision validation failed";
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
          type: 'form11-disciplinary',
          name: 'disciplinary_case'
        }
      ]
    }
  ]
};