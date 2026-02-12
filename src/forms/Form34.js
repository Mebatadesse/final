export const RISK_EVALUATION = {
  formId: "FORM_34",
  formName: "Risk Evaluation Form",
  formType: "risk-evaluation",
  
  // 🔴 NEW: Validation configuration
  validation: {
    // 1. Required fields
    requiredFields: [
      'footerName',
      'footerDate',
      'footerSignature'
    ],
    
    // 2. Custom validation rules
    customRules: [
      {
        // Rule 1: Validate Part A - Risk analysis without controls
        validate: (formData) => {
          const partA = formData.partA;
          if (!partA || typeof partA !== 'object') return true;
          
          // Check if risk analysis without controls is complete
          const withoutControls = partA.riskWithoutControls;
          if (!withoutControls || typeof withoutControls !== 'object') return true;
          
          // If any field in risk analysis is filled, all should be filled
          const fields = ['likelihood', 'consequence', 'riskLevel'];
          const hasAnyData = fields.some(field => 
            withoutControls[field] && 
            typeof withoutControls[field] === 'string' && 
            withoutControls[field].trim() !== ''
          );
          
          if (!hasAnyData) return true; // No data, skip validation
          
          // If any data exists, all fields should be filled
          return fields.every(field => 
            withoutControls[field] && 
            typeof withoutControls[field] === 'string' && 
            withoutControls[field].trim() !== ''
          );
        },
        message: (formData) => {
          const partA = formData.partA;
          if (!partA || typeof partA !== 'object') return "❌ Part A data structure is invalid";
          
          const withoutControls = partA.riskWithoutControls;
          if (!withoutControls || typeof withoutControls !== 'object') return "❌ Risk analysis without controls data is missing";
          
          const fields = [
            { key: 'likelihood', label: 'Likelihood' },
            { key: 'consequence', label: 'Consequence' },
            { key: 'riskLevel', label: 'Risk Level' }
          ];
          
          const missingFields = [];
          
          fields.forEach(field => {
            const fieldValue = withoutControls[field.key];
            if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
              missingFields.push(field.label);
            }
          });
          
          if (missingFields.length === 0) return "❌ Risk analysis without controls validation failed";
          
          // Check if we have any data at all
          const hasAnyData = fields.some(field => 
            withoutControls[field.key] && 
            typeof withoutControls[field.key] === 'string' && 
            withoutControls[field.key].trim() !== ''
          );
          
          if (hasAnyData) {
            return `❌ Part A - Risk Analysis Without Controls: Missing ${missingFields.join(', ')}`;
          }
          
          return "❌ Part A validation failed";
        }
      },
      {
        // Rule 2: Validate Part A - Risk acceptance is selected
        validate: (formData) => {
          const partA = formData.partA;
          if (!partA || typeof partA !== 'object') return true;
          
          const riskAcceptance = partA.riskAcceptance;
          if (!riskAcceptance) return false;
          
          const validOptions = [
            "Accepted", 
            "Accepted with Existing Controls", 
            "Not Accepted", 
            "Not Accepted – Explore Treatment Options (complete Part B – see over page)"
          ];
          
          return validOptions.includes(riskAcceptance);
        },
        message: (formData) => {
          const partA = formData.partA;
          if (!partA || typeof partA !== 'object') return "❌ Part A data structure is invalid";
          
          const riskAcceptance = partA.riskAcceptance;
          
          if (!riskAcceptance) {
            return "❌ Part A - Risk Acceptance: Selection is required";
          }
          
          const validOptions = [
            "Accepted", 
            "Accepted with Existing Controls", 
            "Not Accepted", 
            "Not Accepted – Explore Treatment Options (complete Part B – see over page)"
          ];
          
          if (!validOptions.includes(riskAcceptance)) {
            return `❌ Part A - Risk Acceptance: Invalid selection "${riskAcceptance}" (valid: ${validOptions.join(', ')})`;
          }
          
          return "❌ Risk acceptance validation failed";
        }
      },
      {
        // Rule 3: If Part A indicates need for Part B, validate Part B completion
        validate: (formData) => {
          const partA = formData.partA;
          const partB = formData.partB;
          
          if (!partA || typeof partA !== 'object') return true;
          
          const riskAcceptance = partA.riskAcceptance;
          const requiresPartB = riskAcceptance === "Not Accepted – Explore Treatment Options (complete Part B – see over page)";
          
          if (!requiresPartB) return true; // Part B not required
          
          // If Part B is required, check if it has data
          if (!partB || typeof partB !== 'object') return false;
          
          // Check essential Part B fields
          const requiredFields = [
            'preferredTreatmentDescription',
            'preferredTreatmentReasons',
            'personToImplement',
            'timeFrameForImplementation',
            'monitorTreatment',
            'timeFrameForReview'
          ];
          
          return requiredFields.every(field => 
            partB[field] && 
            typeof partB[field] === 'string' && 
            partB[field].trim() !== ''
          );
        },
        message: (formData) => {
          const partA = formData.partA;
          const partB = formData.partB;
          
          if (!partA || typeof partA !== 'object') return "❌ Part A data structure is invalid";
          
          const riskAcceptance = partA.riskAcceptance;
          const requiresPartB = riskAcceptance === "Not Accepted – Explore Treatment Options (complete Part B – see over page)";
          
          if (!requiresPartB) return "❌ Part B validation not required";
          
          if (!partB || typeof partB !== 'object') {
            return "❌ Part B: Required because Part A indicates 'Not Accepted – Explore Treatment Options'";
          }
          
          const requiredFields = [
            { key: 'preferredTreatmentDescription', label: 'Preferred Treatment Description' },
            { key: 'preferredTreatmentReasons', label: 'Preferred Treatment Reasons' },
            { key: 'personToImplement', label: 'Person to Implement Treatment' },
            { key: 'timeFrameForImplementation', label: 'Time Frame for Implementation' },
            { key: 'monitorTreatment', label: 'Monitor Treatment' },
            { key: 'timeFrameForReview', label: 'Time Frame for Review of Risk' }
          ];
          
          const missingFields = [];
          
          requiredFields.forEach(field => {
            const fieldValue = partB[field.key];
            if (!fieldValue || typeof fieldValue !== 'string' || fieldValue.trim() === '') {
              missingFields.push(field.label);
            }
          });
          
          if (missingFields.length === 0) return "❌ Part B validation failed";
          
          return `❌ Part B - Required fields missing: ${missingFields.join(', ')}`;
        }
      },
      {
        // Rule 4: Validate likelihood values
        validate: (formData) => {
          const validateLikelihood = (value) => {
            if (!value || typeof value !== 'string') return true;
            
            const trimmed = value.trim();
            if (trimmed === '') return true;
            
            const validValues = ['Rare', 'Unlikely', 'Possible', 'Likely', 'Almost Certain', 
                                '1', '2', '3', '4', '5', 'Low', 'Medium', 'High'];
            
            return validValues.some(valid => 
              trimmed.toLowerCase() === valid.toLowerCase()
            ) || /^[A-Za-z0-9\s]{1,20}$/.test(trimmed);
          };
          
          let allValid = true;
          
          // Check Part A - without controls
          if (formData.partA && formData.partA.riskWithoutControls && 
              formData.partA.riskWithoutControls.likelihood) {
            allValid = allValid && validateLikelihood(formData.partA.riskWithoutControls.likelihood);
          }
          
          // Check Part A - with existing controls
          if (formData.partA && formData.partA.riskWithExistingControls && 
              formData.partA.riskWithExistingControls.likelihood) {
            allValid = allValid && validateLikelihood(formData.partA.riskWithExistingControls.likelihood);
          }
          
          // Check Part B - with preferred treatment
          if (formData.partB && formData.partB.riskWithPreferredTreatment && 
              formData.partB.riskWithPreferredTreatment.likelihood) {
            allValid = allValid && validateLikelihood(formData.partB.riskWithPreferredTreatment.likelihood);
          }
          
          return allValid;
        },
        message: (formData) => {
          const likelihoodErrors = [];
          
          // Check Part A - without controls
          if (formData.partA && formData.partA.riskWithoutControls && 
              formData.partA.riskWithoutControls.likelihood) {
            const likelihood = formData.partA.riskWithoutControls.likelihood.trim();
            if (likelihood !== '' && !/^[A-Za-z0-9\s]{1,20}$/.test(likelihood)) {
              likelihoodErrors.push(`Part A - Without Controls: Invalid likelihood "${likelihood}"`);
            }
          }
          
          // Check Part A - with existing controls
          if (formData.partA && formData.partA.riskWithExistingControls && 
              formData.partA.riskWithExistingControls.likelihood) {
            const likelihood = formData.partA.riskWithExistingControls.likelihood.trim();
            if (likelihood !== '' && !/^[A-Za-z0-9\s]{1,20}$/.test(likelihood)) {
              likelihoodErrors.push(`Part A - With Existing Controls: Invalid likelihood "${likelihood}"`);
            }
          }
          
          // Check Part B - with preferred treatment
          if (formData.partB && formData.partB.riskWithPreferredTreatment && 
              formData.partB.riskWithPreferredTreatment.likelihood) {
            const likelihood = formData.partB.riskWithPreferredTreatment.likelihood.trim();
            if (likelihood !== '' && !/^[A-Za-z0-9\s]{1,20}$/.test(likelihood)) {
              likelihoodErrors.push(`Part B - With Preferred Treatment: Invalid likelihood "${likelihood}"`);
            }
          }
          
          if (likelihoodErrors.length === 0) return "❌ Likelihood validation failed";
          
          return `❌ Invalid likelihood values:\n${likelihoodErrors.map(error => `• ${error}`).join('\n')}`;
        }
      },
      {
        // Rule 5: Validate consequence values
        validate: (formData) => {
          const validateConsequence = (value) => {
            if (!value || typeof value !== 'string') return true;
            
            const trimmed = value.trim();
            if (trimmed === '') return true;
            
            const validValues = ['Insignificant', 'Minor', 'Moderate', 'Major', 'Catastrophic',
                                '1', '2', '3', '4', '5', 'Low', 'Medium', 'High', 'Extreme'];
            
            return validValues.some(valid => 
              trimmed.toLowerCase() === valid.toLowerCase()
            ) || /^[A-Za-z0-9\s]{1,20}$/.test(trimmed);
          };
          
          let allValid = true;
          
          // Check Part A - without controls
          if (formData.partA && formData.partA.riskWithoutControls && 
              formData.partA.riskWithoutControls.consequence) {
            allValid = allValid && validateConsequence(formData.partA.riskWithoutControls.consequence);
          }
          
          // Check Part A - with existing controls
          if (formData.partA && formData.partA.riskWithExistingControls && 
              formData.partA.riskWithExistingControls.consequence) {
            allValid = allValid && validateConsequence(formData.partA.riskWithExistingControls.consequence);
          }
          
          // Check Part B - with preferred treatment
          if (formData.partB && formData.partB.riskWithPreferredTreatment && 
              formData.partB.riskWithPreferredTreatment.consequence) {
            allValid = allValid && validateConsequence(formData.partB.riskWithPreferredTreatment.consequence);
          }
          
          return allValid;
        },
        message: (formData) => {
          const consequenceErrors = [];
          
          // Check Part A - without controls
          if (formData.partA && formData.partA.riskWithoutControls && 
              formData.partA.riskWithoutControls.consequence) {
            const consequence = formData.partA.riskWithoutControls.consequence.trim();
            if (consequence !== '' && !/^[A-Za-z0-9\s]{1,20}$/.test(consequence)) {
              consequenceErrors.push(`Part A - Without Controls: Invalid consequence "${consequence}"`);
            }
          }
          
          // Check Part A - with existing controls
          if (formData.partA && formData.partA.riskWithExistingControls && 
              formData.partA.riskWithExistingControls.consequence) {
            const consequence = formData.partA.riskWithExistingControls.consequence.trim();
            if (consequence !== '' && !/^[A-Za-z0-9\s]{1,20}$/.test(consequence)) {
              consequenceErrors.push(`Part A - With Existing Controls: Invalid consequence "${consequence}"`);
            }
          }
          
          // Check Part B - with preferred treatment
          if (formData.partB && formData.partB.riskWithPreferredTreatment && 
              formData.partB.riskWithPreferredTreatment.consequence) {
            const consequence = formData.partB.riskWithPreferredTreatment.consequence.trim();
            if (consequence !== '' && !/^[A-Za-z0-9\s]{1,20}$/.test(consequence)) {
              consequenceErrors.push(`Part B - With Preferred Treatment: Invalid consequence "${consequence}"`);
            }
          }
          
          if (consequenceErrors.length === 0) return "❌ Consequence validation failed";
          
          return `❌ Invalid consequence values:\n${consequenceErrors.map(error => `• ${error}`).join('\n')}`;
        }
      },
      {
        // Rule 6: Validate footer date is not in the future
        validate: (formData) => {
          const footerDate = formData.footerDate;
          if (!footerDate) return true;
          
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          const date = new Date(footerDate);
          return !isNaN(date.getTime()) && date <= today;
        },
        message: (formData) => {
          const footerDate = formData.footerDate;
          
          if (!footerDate) return "❌ Footer date is required";
          
          const date = new Date(footerDate);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          if (isNaN(date.getTime())) {
            return `❌ Invalid footer date format: "${footerDate}". Use YYYY-MM-DD format`;
          }
          
          if (date > today) {
            return "❌ Footer date cannot be in the future";
          }
          
          return "❌ Footer date validation failed";
        }
      }
    ],
    
    // 3. Field-specific validators
    fieldValidators: {
      footerName: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const trimmed = value.trim();
            return trimmed.length >= 2 && trimmed.length <= 100;
          },
          message: (value) => {
            if (!value) return "❌ Name is required";
            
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
      footerSignature: [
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
      footerDate: [
        {
          validate: (value) => {
            if (!value) return false;
            
            const date = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            return !isNaN(date.getTime()) && date <= today;
          },
          message: (value) => {
            if (!value) return "❌ Date is required";
            
            const date = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (isNaN(date.getTime())) {
              return `❌ Invalid date format: "${value}". Use YYYY-MM-DD format`;
            }
            
            if (date > today) {
              return "❌ Date cannot be in the future";
            }
            
            return "❌ Date validation failed";
          }
        }
      ],
      partA: [
        {
          // Validate existing controls description if provided
          validate: (value) => {
            if (!value || typeof value !== 'object') return true;
            
            const existingControls = value.existingControlsDescription;
            if (!existingControls || typeof existingControls !== 'string') return true;
            
            const trimmed = existingControls.trim();
            if (trimmed === '') return true;
            
            return trimmed.length >= 5 && trimmed.length <= 500;
          },
          message: (value) => {
            if (!value || typeof value !== 'object') return "❌ Part A data structure is invalid";
            
            const existingControls = value.existingControlsDescription;
            if (!existingControls || typeof existingControls !== 'string') return null;
            
            const trimmed = existingControls.trim();
            if (trimmed === '') return null;
            
            if (trimmed.length < 5) {
              return "❌ Part A - Existing Controls: Description must be at least 5 characters";
            }
            
            if (trimmed.length > 500) {
              return `❌ Part A - Existing Controls: Description cannot exceed 500 characters (current: ${trimmed.length})`;
            }
            
            return null;
          }
        },
        {
          // Validate risk level values
          validate: (value) => {
            if (!value || typeof value !== 'object') return true;
            
            const validateRiskLevel = (riskLevel) => {
              if (!riskLevel || typeof riskLevel !== 'string') return true;
              
              const trimmed = riskLevel.trim();
              if (trimmed === '') return true;
              
              const validLevels = ['Low', 'Medium', 'High', 'Extreme', 
                                  '1', '2', '3', '4', '5',
                                  'Acceptable', 'Tolerable', 'Intolerable'];
              
              return validLevels.some(level => 
                trimmed.toLowerCase() === level.toLowerCase()
              ) || /^[A-Za-z0-9\s]{1,20}$/.test(trimmed);
            };
            
            let allValid = true;
            
            // Check risk without controls
            if (value.riskWithoutControls && value.riskWithoutControls.riskLevel) {
              allValid = allValid && validateRiskLevel(value.riskWithoutControls.riskLevel);
            }
            
            // Check risk with existing controls
            if (value.riskWithExistingControls && value.riskWithExistingControls.riskLevel) {
              allValid = allValid && validateRiskLevel(value.riskWithExistingControls.riskLevel);
            }
            
            return allValid;
          },
          message: (value) => {
            if (!value || typeof value !== 'object') return "❌ Part A data structure is invalid";
            
            const riskLevelErrors = [];
            
            // Check risk without controls
            if (value.riskWithoutControls && value.riskWithoutControls.riskLevel) {
              const riskLevel = value.riskWithoutControls.riskLevel.trim();
              if (riskLevel !== '' && !/^[A-Za-z0-9\s]{1,20}$/.test(riskLevel)) {
                riskLevelErrors.push(`Part A - Without Controls: Invalid risk level "${riskLevel}"`);
              }
            }
            
            // Check risk with existing controls
            if (value.riskWithExistingControls && value.riskWithExistingControls.riskLevel) {
              const riskLevel = value.riskWithExistingControls.riskLevel.trim();
              if (riskLevel !== '' && !/^[A-Za-z0-9\s]{1,20}$/.test(riskLevel)) {
                riskLevelErrors.push(`Part A - With Existing Controls: Invalid risk level "${riskLevel}"`);
              }
            }
            
            if (riskLevelErrors.length === 0) return null;
            
            return `❌ Part A - Invalid risk levels:\n${riskLevelErrors.map(error => `• ${error}`).join('\n')}`;
          }
        }
      ],
      partB: [
        {
          // Validate treatment options description if provided
          validate: (value) => {
            if (!value || typeof value !== 'object') return true;
            
            const treatmentOptions = value.treatmentOptions;
            if (!treatmentOptions || typeof treatmentOptions !== 'string') return true;
            
            const trimmed = treatmentOptions.trim();
            if (trimmed === '') return true;
            
            return trimmed.length >= 10 && trimmed.length <= 1000;
          },
          message: (value) => {
            if (!value || typeof value !== 'object') return "❌ Part B data structure is invalid";
            
            const treatmentOptions = value.treatmentOptions;
            if (!treatmentOptions || typeof treatmentOptions !== 'string') return null;
            
            const trimmed = treatmentOptions.trim();
            if (trimmed === '') return null;
            
            if (trimmed.length < 10) {
              return "❌ Part B - Treatment Options: Description must be at least 10 characters";
            }
            
            if (trimmed.length > 1000) {
              return `❌ Part B - Treatment Options: Description cannot exceed 1000 characters (current: ${trimmed.length})`;
            }
            
            return null;
          }
        },
        {
          // Validate preferred treatment description
          validate: (value) => {
            if (!value || typeof value !== 'object') return true;
            
            const treatmentDesc = value.preferredTreatmentDescription;
            if (!treatmentDesc || typeof treatmentDesc !== 'string') return true;
            
            const trimmed = treatmentDesc.trim();
            if (trimmed === '') return true;
            
            return trimmed.length >= 10 && trimmed.length <= 500;
          },
          message: (value) => {
            if (!value || typeof value !== 'object') return "❌ Part B data structure is invalid";
            
            const treatmentDesc = value.preferredTreatmentDescription;
            if (!treatmentDesc || typeof treatmentDesc !== 'string') return null;
            
            const trimmed = treatmentDesc.trim();
            if (trimmed === '') return null;
            
            if (trimmed.length < 10) {
              return "❌ Part B - Preferred Treatment: Description must be at least 10 characters";
            }
            
            if (trimmed.length > 500) {
              return `❌ Part B - Preferred Treatment: Description cannot exceed 500 characters (current: ${trimmed.length})`;
            }
            
            return null;
          }
        },
        {
          // Validate preferred treatment reasons
          validate: (value) => {
            if (!value || typeof value !== 'object') return true;
            
            const treatmentReasons = value.preferredTreatmentReasons;
            if (!treatmentReasons || typeof treatmentReasons !== 'string') return true;
            
            const trimmed = treatmentReasons.trim();
            if (trimmed === '') return true;
            
            return trimmed.length >= 10 && trimmed.length <= 500;
          },
          message: (value) => {
            if (!value || typeof value !== 'object') return "❌ Part B data structure is invalid";
            
            const treatmentReasons = value.preferredTreatmentReasons;
            if (!treatmentReasons || typeof treatmentReasons !== 'string') return null;
            
            const trimmed = treatmentReasons.trim();
            if (trimmed === '') return null;
            
            if (trimmed.length < 10) {
              return "❌ Part B - Preferred Treatment: Reasons must be at least 10 characters";
            }
            
            if (trimmed.length > 500) {
              return `❌ Part B - Preferred Treatment: Reasons cannot exceed 500 characters (current: ${trimmed.length})`;
            }
            
            return null;
          }
        },
        {
          // Validate risk acceptance in Part B
          validate: (value) => {
            if (!value || typeof value !== 'object') return true;
            
            const riskAcceptance = value.riskAcceptance;
            if (!riskAcceptance) return true;
            
            const validOptions = ["Accepted", "Not Accepted"];
            
            return validOptions.includes(riskAcceptance);
          },
          message: (value) => {
            if (!value || typeof value !== 'object') return "❌ Part B data structure is invalid";
            
            const riskAcceptance = value.riskAcceptance;
            if (!riskAcceptance) return null;
            
            const validOptions = ["Accepted", "Not Accepted"];
            
            if (!validOptions.includes(riskAcceptance)) {
              return `❌ Part B - Risk Acceptance: Invalid selection "${riskAcceptance}" (valid: ${validOptions.join(', ')})`;
            }
            
            return null;
          }
        },
        {
          // Validate person to implement
          validate: (value) => {
            if (!value || typeof value !== 'object') return true;
            
            const personToImplement = value.personToImplement;
            if (!personToImplement || typeof personToImplement !== 'string') return true;
            
            const trimmed = personToImplement.trim();
            if (trimmed === '') return true;
            
            return trimmed.length >= 2 && trimmed.length <= 100;
          },
          message: (value) => {
            if (!value || typeof value !== 'object') return "❌ Part B data structure is invalid";
            
            const personToImplement = value.personToImplement;
            if (!personToImplement || typeof personToImplement !== 'string') return null;
            
            const trimmed = personToImplement.trim();
            if (trimmed === '') return null;
            
            if (trimmed.length < 2) {
              return "❌ Part B - Person to Implement: Must be at least 2 characters";
            }
            
            if (trimmed.length > 100) {
              return `❌ Part B - Person to Implement: Cannot exceed 100 characters (current: ${trimmed.length})`;
            }
            
            return null;
          }
        },
        {
          // Validate time frame fields
          validate: (value) => {
            if (!value || typeof value !== 'object') return true;
            
            const validateTimeFrame = (fieldValue) => {
              if (!fieldValue || typeof fieldValue !== 'string') return true;
              
              const trimmed = fieldValue.trim();
              if (trimmed === '') return true;
              
              return trimmed.length >= 2 && trimmed.length <= 100;
            };
            
            const fields = ['timeFrameForImplementation', 'timeFrameForReview'];
            return fields.every(field => validateTimeFrame(value[field]));
          },
          message: (value) => {
            if (!value || typeof value !== 'object') return "❌ Part B data structure is invalid";
            
            const timeFrameErrors = [];
            
            const fields = [
              { key: 'timeFrameForImplementation', label: 'Time Frame for Implementation' },
              { key: 'timeFrameForReview', label: 'Time Frame for Review' }
            ];
            
            fields.forEach(field => {
              const fieldValue = value[field.key];
              if (fieldValue && typeof fieldValue === 'string' && fieldValue.trim() !== '') {
                const trimmed = fieldValue.trim();
                if (trimmed.length < 2) {
                  timeFrameErrors.push(`Part B - ${field.label}: Must be at least 2 characters`);
                } else if (trimmed.length > 100) {
                  timeFrameErrors.push(`Part B - ${field.label}: Cannot exceed 100 characters (current: ${trimmed.length})`);
                }
              }
            });
            
            if (timeFrameErrors.length === 0) return null;
            
            return `❌ Part B - Time frame errors:\n${timeFrameErrors.map(error => `• ${error}`).join('\n')}`;
          }
        }
      ]
    }
  },
  
  sections: [
    {
      rows: [
        {
          type: "risk-evaluation-block",
          title: "PART A",
          name: "partA",
          rows: [
            { 
              label: "Analysis of Risk Without Controls", 
              type: "matrix",
              columns: ["Likelihood", "Consequence", "Risk Level"] 
            },
            { label: "Description of Any Existing Controls", type: "text" },
            { 
              label: "Analysis of Risk with Existing Controls", 
              type: "matrix",
              columns: ["Likelihood", "Consequence", "Risk Level"] 
            },
            { 
              label: "Risk Acceptance", 
              type: "options", 
              options: [
                "Accepted", 
                "Accepted with Existing Controls", 
                "Not Accepted", 
                "Not Accepted – Explore Treatment Options (complete Part B – see over page)"
              ] 
            }
          ]
        },
        {
          type: "risk-evaluation-block",
          title: "PART B",
          name: "partB",
          rows: [
            { label: "Identify Possible Treatment Options", type: "text" },
            { 
              label: "Preferred Treatment Option", 
              type: "split-text", 
              subLabels: ["Description", "Reasons"] 
            },
            { 
              label: "Analysis of Risk with Preferred Treatment Option", 
              type: "matrix",
              columns: ["Likelihood", "Consequence", "Risk Level"] 
            },
            { label: "Risk Acceptance", type: "options", options: ["Accepted", "Not Accepted"] },
            { label: "Person to Implement Treatment", type: "single-line" },
            { label: "Time Frame for Implementation", type: "single-line" },
            { label: "Monitor Treatment", type: "single-line" },
            { label: "Time Frame for Review of Risk", type: "single-line" }
          ]
        },
        {
          type: "risk-footer-fillable",
          fields: [
            { label: "Name:", name: "footerName" },
            { label: "Date:", name: "footerDate" },
            { label: "Signature:", name: "footerSignature" }
          ]
        }
      ]
    }
  ]
};