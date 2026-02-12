import React from 'react';
import './FormRenderer.css';

const FormRenderer = ({ formDefinition, formData = {}, setFormData }) => {
  if (!formDefinition || !formDefinition.sections) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleToggleMark = (name, label) => {
    setFormData(prev => ({
      ...prev,
      new_doc: "", 
      doc_change: "", 
      ext_doc: "",
      [name]: "✓",
      activeGridLabel: `For ${label.replace(':', '')}:`
    }));
  };

  const addRow = (tableName) => {
    const currentRows = formData[tableName] || [];
    setFormData(prev => ({
      ...prev,
      [tableName]: [...currentRows, { docTitle: "", docNo: "" }]
    }));
  };

  const updateDynamicRow = (tableName, index, field, value) => {
    const updatedRows = [...(formData[tableName] || [])];
    if (updatedRows[index]) {
      updatedRows[index][field] = value;
      setFormData(prev => ({ ...prev, [tableName]: updatedRows }));
    }
  };

  const updateScheduleCell = (tableName, timeLabel, field, value) => {
    setFormData(prev => ({
      ...prev,
      [tableName]: {
        ...(prev[tableName] || {}),
        [`${timeLabel}_${field}`]: value
      }
    }));
  };

  const addLogRow = (tableName) => {
    const currentRows = formData[tableName] || Array.from({ length: 5 }, () => ({}));
    setFormData(prev => ({
      ...prev,
      [tableName]: [...currentRows, {}]
    }));
  };

  const updateLogRow = (tableName, index, field, value) => {
    const currentRows = [...(formData[tableName] || Array.from({ length: 5 }, () => ({})))];
    currentRows[index] = { ...currentRows[index], [field]: value };
    setFormData(prev => ({ ...prev, [tableName]: currentRows }));
  };

  const removeLogRow = (tableName, index) => {
    const currentRows = formData[tableName] || Array.from({ length: 5 }, () => ({}));
    if (currentRows.length <= 1) return; 
    const updatedRows = currentRows.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, [tableName]: updatedRows }));
  };

  return (
    <div className="insa-document-body">
      {formDefinition.sections.map((section, sIdx) => (
        <div key={sIdx} className="insa-section-container">
          {section.sectionTitle && <div className="insa-section-header">{section.sectionTitle}</div>}
          
          {section.rows.map((row, rIdx) => {
            // --- NEW: Form 08 Closed File Layout ---
            if (row.type === 'closed-file-layout') {
              return (
                <div key={rIdx} className="insa-closed-file-container">
                  <div className="insa-closed-main-title">{row.titleAmharic}</div>
                  <div className="insa-closed-sub-title">{row.titleEnglish}</div>
                  
                  <div className="insa-closed-file-no-box">
                    <label>የፋይል ቁጥር / File Number</label>
                    <input type="text" name="fileNumber" value={formData.fileNumber || ""} onChange={handleChange} className="insa-dotted-input-centered" />
                  </div>

                  <div className="insa-closed-warning">
                    <div className="insa-warn-am">{row.warningAmharic}</div>
                    <div className="insa-warn-en">{row.warningEnglish}</div>
                  </div>

                  {row.fields.map((f, fIdx) => (
                    <React.Fragment key={fIdx}>
                      <div className="insa-closed-field-row">
                        <label className="insa-closed-field-label">{f.label}</label>
                        {f.type === 'textarea' ? (
                          <textarea name={f.name} value={formData[f.name] || ""} onChange={handleChange} className="insa-dotted-textarea" rows="4" />
                        ) : (
                          <input type={f.type} name={f.name} value={formData[f.name] || ""} onChange={handleChange} className="insa-dotted-input" />
                        )}
                      </div>
                      {fIdx < row.fields.length - 1 && <div className="blank-line"></div>}
                    </React.Fragment>
                  ))}

                  <div className="insa-closed-footer">
                    {row.footer.map((ft, ftIdx) => (
                      <div key={ftIdx} className="insa-footer-sig-block">
                        <label>{ft.label}</label>
                        <input type="text" name={ft.name} value={formData[ft.name] || ""} onChange={handleChange} className="insa-line-input-footer" />
                      </div>
                    ))}
                  </div>
                </div>
              );
            }
                        /* --- ADDED: Form 09 - Risk Assessment Form --- */
/* --- ADDED: Form 09 - Risk Assessment Form --- */
if (row.type === 'risk-assessment') {
  const riskData = formData[row.name] || {
    step: 1,
    step1: {},
    step2: {},
    step3: {},
    step4: {},
    step5: {},
    step6: {},
    step7: {},
    step8: {},
    step9: {},
    step10: {}
  };

  const setRiskData = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [row.name]: {
        ...prev[row.name],
        [field]: value
      }
    }));
  };

  const setRiskStepData = (step, field, value) => {
    setFormData(prev => ({
      ...prev,
      [row.name]: {
        ...prev[row.name],
        step: step,
        [`step${step}`]: {
          ...(prev[row.name]?.[`step${step}`] || {}),
          [field]: value
        }
      }
    }));
  };

  const nextStep = () => {
    const current = riskData.step || 1;
    if (current < 10) {
      setRiskData('step', current + 1);
    }
  };

  const prevStep = () => {
    const current = riskData.step || 1;
    if (current > 1) {
      setRiskData('step', current - 1);
    }
  };

  const currentStep = riskData.step || 1;
  const stepData = riskData[`step${currentStep}`] || {};

  // Helper to update arrays in step data
  const updateStepArray = (arrayName, index, value) => {
    const currentArray = stepData[arrayName] || [];
    const updatedArray = [...currentArray];
    updatedArray[index] = value;
    setRiskStepData(currentStep, arrayName, updatedArray);
  };

  return (
    <div key={rIdx} className="ra-container">

      {/* Step 1: General Information */}
      {currentStep === 1 && (
        <div className="ra-page-content">
          <div className="ra-border-box">
            <div className="ra-field-row ra-bg-green">
              <label className="ra-bold">Directorate or Service:</label>
              <input 
                type="text" 
                value={stepData.directorate || ""} 
                onChange={(e) => setRiskStepData(currentStep, 'directorate', e.target.value)} 
              />
            </div>
            <div className="ra-grid-3">
              <div className="ra-cell">
                <label>Assessment No:</label>
                <input 
                  type="text" 
                  value={stepData.assessmentNo || ""} 
                  onChange={(e) => setRiskStepData(currentStep, 'assessmentNo', e.target.value)}
                />
              </div>
              <div className="ra-cell">
                <label>Assessment Date:</label>
                <input 
                  type="text" 
                  placeholder="dd/mm/yyyy" 
                  value={stepData.assessmentDate || ""} 
                  onChange={(e) => setRiskStepData(currentStep, 'assessmentDate', e.target.value)}
                />
              </div>
              <div className="ra-cell">
                <label>Review Date:</label>
                <input 
                  type="text" 
                  placeholder="dd/mm/yyyy" 
                  value={stepData.reviewDate || ""} 
                  onChange={(e) => setRiskStepData(currentStep, 'reviewDate', e.target.value)}
                />
              </div>
            </div>
            <div className="ra-padded-area">
              <label className="ra-bold">What is the risk area being assessed? Describe the item, job, process, work arrangement, etc.:</label>
              <textarea 
                className="ra-textarea-lined"
                value={stepData.riskArea || ""} 
                onChange={(e) => setRiskStepData(currentStep, 'riskArea', e.target.value)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Risk Identification - Categories */}
      {currentStep === 2 && (
        <div className="ra-page-content">
          <div className="ra-border-box">
            <div className="ra-step-banner ra-bg-green">Step - 1 Form Risk Assessment team. Decide who else should be consulted.</div>
            <div className="ra-padded-area">
              <label className="ra-bold">Risk Assessment team:</label>
              <textarea 
                className="ra-small-text"
                value={stepData.team || ""} 
                onChange={(e) => setRiskStepData(currentStep, 'team', e.target.value)}
              />
              <label className="ra-bold">Name of Consultants:</label>
              <textarea 
                className="ra-small-text"
                value={stepData.consultants || ""} 
                onChange={(e) => setRiskStepData(currentStep, 'consultants', e.target.value)}
              />
            </div>
            <div className="ra-step-banner ra-bg-green">Step - 2 Identify the risk associated with the subject or situation being assessed</div>
            <table className="ra-cat-table">
              <thead>
                <tr>
                  <th>Physical Work Environment</th><th className="ra-gap"></th>
                  <th>Ergonomic</th><th className="ra-gap"></th>
                  <th>Psychological environment...</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td>
                      <input 
                        type="text" 
                        value={stepData.physical?.[i] || ""} 
                        onChange={(e) => {
                          const physical = stepData.physical || [];
                          physical[i] = e.target.value;
                          setRiskStepData(currentStep, 'physical', [...physical]);
                        }}
                      />
                    </td>
                    <td className="ra-gap"></td>
                    <td>
                      <input 
                        type="text" 
                        value={stepData.ergonomic?.[i] || ""} 
                        onChange={(e) => {
                          const ergonomic = stepData.ergonomic || [];
                          ergonomic[i] = e.target.value;
                          setRiskStepData(currentStep, 'ergonomic', [...ergonomic]);
                        }}
                      />
                    </td>
                    <td className="ra-gap"></td>
                    <td>
                      <input 
                        type="text" 
                        value={stepData.psychological?.[i] || ""} 
                        onChange={(e) => {
                          const psychological = stepData.psychological || [];
                          psychological[i] = e.target.value;
                          setRiskStepData(currentStep, 'psychological', [...psychological]);
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
         
        </div>
      )}

      {/* Step 3: Risk Identification - List */}
      {currentStep === 3 && (
        <div className="ra-page-content">
          <div className="ra-border-box">
            <table className="ra-cat-table">
              <thead>
                <tr>
                  <th>Health and Security</th><th className="ra-gap"></th>
                  <th>Equipment</th><th className="ra-gap"></th>
                  <th>Other</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td>
                      <input 
                        type="text" 
                        value={stepData.health?.[i] || ""} 
                        onChange={(e) => {
                          const health = stepData.health || [];
                          health[i] = e.target.value;
                          setRiskStepData(currentStep, 'health', [...health]);
                        }}
                      />
                    </td>
                    <td className="ra-gap"></td>
                    <td>
                      <input 
                        type="text" 
                        value={stepData.equipment?.[i] || ""} 
                        onChange={(e) => {
                          const equipment = stepData.equipment || [];
                          equipment[i] = e.target.value;
                          setRiskStepData(currentStep, 'equipment', [...equipment]);
                        }}
                      />
                    </td>
                    <td className="ra-gap"></td>
                    <td>
                      <input 
                        type="text" 
                        value={stepData.other?.[i] || ""} 
                        onChange={(e) => {
                          const other = stepData.other || [];
                          other[i] = e.target.value;
                          setRiskStepData(currentStep, 'other', [...other]);
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="ra-padded-area ra-bold ra-top-border">List the risks identified from the above</div>
            <div className="ra-split-list">
              <div className="ra-list-col">
                {[1, 2, 3, 4, 5].map(n => (
                  <div className="ra-list-item" key={n}>
                    <span>{n}.</span>
                    <input 
                      type="text" 
                      value={stepData.risks?.[n-1] || ""} 
                      onChange={(e) => {
                        const risks = stepData.risks || Array(10).fill('');
                        risks[n-1] = e.target.value;
                        setRiskStepData(currentStep, 'risks', [...risks]);
                      }}
                    />
                  </div>
                ))}
              </div>
              <div className="ra-list-col">
                {[6, 7, 8, 9, 10].map(n => (
                  <div className="ra-list-item" key={n}>
                    <span>{n}.</span>
                    <input 
                      type="text" 
                      value={stepData.risks?.[n-1] || ""} 
                      onChange={(e) => {
                        const risks = stepData.risks || Array(10).fill('');
                        risks[n-1] = e.target.value;
                        setRiskStepData(currentStep, 'risks', [...risks]);
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
         
        </div>
      )}

      {currentStep === 4 && (
        <div className="ra-page-content">
          <div className="ra-border-box">
            <div className="ra-padded-area ra-top-border">
              <label className="ra-bold">Any specific circumstances (describe):</label>
              <textarea 
                className="ra-mid-text"
                value={stepData.specificCircumstances || ""}
                onChange={(e) => setRiskStepData(currentStep, 'specificCircumstances', e.target.value)}
              />
            </div>
            <div className="ra-padded-area ra-top-border">
              <label className="ra-bold">Any relevant regulation, code, standard or guideline (list):</label>
              <textarea 
                className="ra-mid-text"
                value={stepData.relevantRegulations || ""}
                onChange={(e) => setRiskStepData(currentStep, 'relevantRegulations', e.target.value)}
              />
            </div>
            <div className="ra-step-banner ra-bg-green ra-top-border">Step 3 - Risk Assessment For each identified risk, rate the risk using the Risk Rating Matrix</div>
            <div className="ra-padded-area">
              <textarea 
                className="ra-large-text" 
                placeholder="Assessment details..."
                value={stepData.assessmentDetails || ""}
                onChange={(e) => setRiskStepData(currentStep, 'assessmentDetails', e.target.value)}
              />
            </div>
          </div>
       
        </div>
      )}

{currentStep === 5 && (
  <div className="ra-page-content">
    <div className="ra-border-box">
      <div className="ra-flex-row ra-bg-gray">
        <div className="ra-s4-label ra-bold">Step 4 – Risk controls</div>
        <div className="ra-s4-content">Detail controls measures required to address the risks applying the Hierarchy of Controls</div>
      </div>
      <div className="ra-padded-area ra-top-border ra-bold">Controls to be considered from the following hierarchy of control</div>
      <div className="ra-hierarchy-grid">
        <div className="ra-hierarchy-col">
          {["1. Elimination (is it necessary?)", "2. Substitution", "3. Isolation (restrict access)"].map((t, i) => (
            <div className="ra-check-group" key={i}>
              <div className="ra-check-item">{t}</div>
              <input 
                type="checkbox" 
                checked={stepData[`hierarchy_${i}`] || false}
                onChange={(e) => setRiskStepData(currentStep, `hierarchy_${i}`, e.target.checked)}
              />
            </div>
          ))}
        </div>
        <div className="ra-hierarchy-col">
          {["4. Engineering (guarding, redesign)", "5. Administration (training, SOPs)", "6. Personal Protective Equipment (PPE)"].map((t, i) => (
            <div className="ra-check-group" key={i}>
              <div className="ra-check-item">{t}</div>
              <input 
                type="checkbox" 
                checked={stepData[`hierarchy_${i+3}`] || false}
                onChange={(e) => setRiskStepData(currentStep, `hierarchy_${i+3}`, e.target.checked)}
              />
            </div>
          ))}
        </div>
      </div>
      <table className="ra-control-table">
        <thead>
          <tr>
            <th rowSpan="2" style={{ width: '30%' }}>Identified Risks</th>
            <th rowSpan="2" style={{ width: '15%' }}>Risk assessment Consequences</th>
            <th rowSpan="2" style={{ width: '12%' }}>Risk Rating Likelihood</th>
            <th rowSpan="2" style={{ width: '23%' }}>Required Controls</th>
            <th colSpan="2" style={{ width: '20%' }}>Controls implemented</th>
          </tr>
          <tr><th className="ra-sub-th">Yes</th><th className="ra-sub-th">No</th></tr>
        </thead>
        <tbody>
          {Array(8).fill(0).map((_, i) => (
            <tr key={i}>
              <td className="ra-cell-tall">
                <input 
                  type="text" 
                  className="ra-full-input" 
                  value={stepData[`risk_${i}`] || ""}
                  onChange={(e) => setRiskStepData(currentStep, `risk_${i}`, e.target.value)}
                />
              </td>
              <td className="ra-cell-tall">
                <input 
                  type="text" 
                  className="ra-full-input" 
                  value={stepData[`consequences_${i}`] || ""}
                  onChange={(e) => setRiskStepData(currentStep, `consequences_${i}`, e.target.value)}
                />
              </td>
              <td className="ra-cell-tall">
                <input 
                  type="text" 
                  className="ra-full-input" 
                  value={stepData[`likelihood_${i}`] || ""}
                  onChange={(e) => setRiskStepData(currentStep, `likelihood_${i}`, e.target.value)}
                />
              </td>
              <td className="ra-cell-tall">
                <input 
                  type="text" 
                  className="ra-full-input" 
                  value={stepData[`controls_${i}`] || ""}
                  onChange={(e) => setRiskStepData(currentStep, `controls_${i}`, e.target.value)}
                />
              </td>
              <td className="ra-check-cell">
                <input 
                  type="checkbox" 
                  checked={stepData[`yes_${i}`] || false}
                  onChange={(e) => setRiskStepData(currentStep, `yes_${i}`, e.target.checked)}
                />
              </td>
              <td className="ra-check-cell">
                <input 
                  type="checkbox" 
                  checked={stepData[`no_${i}`] || false}
                  onChange={(e) => setRiskStepData(currentStep, `no_${i}`, e.target.checked)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
   
  </div>
)}


{currentStep === 6 && (
  <div className="ra-page-content">
    <div className="ra-border-box">
      <div className="ra-decision-container">
        <div className="ra-decision-label ra-bold">Is the <br/> risk?</div>
        <div className="ra-decision-options">
          <div className="ra-decision-row">
            <div className="ra-decision-text">Adequately controlled. No further action required – Sign off form as completed.</div>
            <div className="ra-decision-box">
              <input 
                type="checkbox" 
                className="ra-large-check" 
                checked={stepData.adequatelyControlled || false}
                onChange={(e) => setRiskStepData(currentStep, 'adequatelyControlled', e.target.checked)}
              />
            </div>
          </div>
          <div className="ra-decision-row ra-top-border">
            <div className="ra-decision-text">Inadequately controlled. Further Action/Investigation required. **Continue with Step 5.**</div>
            <div className="ra-decision-box">
              <input 
                type="checkbox" 
                className="ra-large-check" 
                checked={stepData.inadequatelyControlled || false}
                onChange={(e) => setRiskStepData(currentStep, 'inadequatelyControlled', e.target.checked)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="ra-step-banner ra-bg-gray ra-top-border ra-bold">Step 5 – Implementation Plan (for controls not already in place)</div>
      <table className="ra-step5-table">
        <thead>
          <tr>
            <th style={{ width: '25%' }}>Control Option</th>
            <th style={{ width: '30%' }}>Resources</th>
            <th style={{ width: '25%' }}>Person(s) responsible</th>
            <th style={{ width: '20%' }}>Proposed implementation date</th>
          </tr>
        </thead>
        <tbody>
          {Array(4).fill(0).map((_, i) => (
            <tr key={i}>
              <td className="ra-cell-tall">
                <input 
                  type="text" 
                  className="ra-full-input" 
                  value={stepData[`controlOption_${i}`] || ""}
                  onChange={(e) => setRiskStepData(currentStep, `controlOption_${i}`, e.target.value)}
                />
              </td>
              <td className="ra-cell-tall">
                <input 
                  type="text" 
                  className="ra-full-input" 
                  value={stepData[`resources_${i}`] || ""}
                  onChange={(e) => setRiskStepData(currentStep, `resources_${i}`, e.target.value)}
                />
              </td>
              <td className="ra-cell-tall">
                <input 
                  type="text" 
                  className="ra-full-input" 
                  value={stepData[`responsible_${i}`] || ""}
                  onChange={(e) => setRiskStepData(currentStep, `responsible_${i}`, e.target.value)}
                />
              </td>
              <td className="ra-cell-tall">
                <input 
                  type="text" 
                  className="ra-full-input" 
                  value={stepData[`implDate_${i}`] || ""}
                  onChange={(e) => setRiskStepData(currentStep, `implDate_${i}`, e.target.value)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    
  </div>
)}
{currentStep === 7 && (
  <div className="ra-page-content">
    <div className="ra-border-box">
      <div className="ra-step-banner ra-bg-gray ra-bold">Step 6 – Comments and endorsements of team members</div>
      <div className="ra-endorsement-section">
        {Array(4).fill(0).map((_, i) => (
          <div className="ra-sig-row" key={i}>
            <div className="ra-sig-field">
              Name: 
              <input 
                type="text" 
                className="ra-line-input" 
                value={stepData[`endorse_name_${i}`] || ""}
                onChange={(e) => setRiskStepData(currentStep, `endorse_name_${i}`, e.target.value)}
              />
            </div>
            <div className="ra-sig-field">
              Signature: 
              <input 
                type="text" 
                className="ra-line-input" 
                value={stepData[`endorse_sig_${i}`] || ""}
                onChange={(e) => setRiskStepData(currentStep, `endorse_sig_${i}`, e.target.value)}
              />
            </div>
            <div className="ra-sig-field">
              Date: 
              <input 
                type="text" 
                className="ra-line-input" 
                value={stepData[`endorse_date_${i}`] || ""}
                onChange={(e) => setRiskStepData(currentStep, `endorse_date_${i}`, e.target.value)}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="ra-padded-area ra-top-border">
        <div className="ra-bold ra-blue-text">Assessment Approval: <span className="ra-normal ra-italic">(eg Process head, Head of RA team)</span></div>
        <p className="ra-statement">I am satisfied that the risks are not significant and/or adequately controlled.</p>
        <div className="ra-approval-list">
          {Array(5).fill(0).map((_, i) => (
            <div className="ra-sig-row-complex" key={i}>
              <div className="ra-sig-field">
                Name: 
                <input 
                  type="text" 
                  className="ra-line-input" 
                  value={stepData[`approval_name_${i}`] || ""}
                  onChange={(e) => setRiskStepData(currentStep, `approval_name_${i}`, e.target.value)}
                />
              </div>
              <div className="ra-sig-field">
                Signature: 
                <input 
                  type="text" 
                  className="ra-line-input" 
                  value={stepData[`approval_sig_${i}`] || ""}
                  onChange={(e) => setRiskStepData(currentStep, `approval_sig_${i}`, e.target.value)}
                />
              </div>
              <div className="ra-sig-field">
                Date: 
                <input 
                  type="text" 
                  className="ra-line-input" 
                  value={stepData[`approval_date_${i}`] || ""}
                  onChange={(e) => setRiskStepData(currentStep, `approval_date_${i}`, e.target.value)}
                />
              </div>
              <div className="ra-sig-field">
                Position: 
                <input 
                  type="text" 
                  className="ra-line-input" 
                  value={stepData[`approval_position_${i}`] || ""}
                  onChange={(e) => setRiskStepData(currentStep, `approval_position_${i}`, e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
   
  </div>
)}
{currentStep === 8 && (
  <div className="ra-page-content">
    <div className="ra-border-box">
      <div className="ra-step-banner ra-bg-gray ra-bold ra-center">RISK CONSEQUENCE RATING TABLE</div>
      <table className="ra-rating-table">
        <thead>
          <tr>
            <th style={{ width: '20%' }}>Types</th>
            <th>Interpretation</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="ra-bold">Critical</td>
            <td>The consequences would stop the operation/service...</td>
          </tr>
          <tr>
            <td className="ra-bold">High</td>
            <td>The consequences would threaten the operation/service...</td>
          </tr>
          <tr>
            <td className="ra-bold">Medium</td>
            <td>The consequences would not threaten the operation/service but subject to review.</td>
          </tr>
          <tr>
            <td className="ra-bold">Low</td>
            <td>The consequences would threaten a minor aspect...</td>
          </tr>
          <tr>
            <td className="ra-bold">Negligible</td>
            <td>The consequences pose no material threat...</td>
          </tr>
        </tbody>
      </table>
      <div className="ra-step-banner ra-bg-gray ra-bold ra-center ra-top-border">RISK PROBABILITY RATING TABLE</div>
      <table className="ra-rating-table">
        <thead>
          <tr>
            <th style={{ width: '20%' }}>Types</th>
            <th>Interpretation</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="ra-bold">Almost Certain</td>
            <td>The event is expected to occur in most circumstances</td>
          </tr>
          <tr>
            <td className="ra-bold">Likely</td>
            <td>The event will probably occur in most circumstances</td>
          </tr>
          <tr>
            <td className="ra-bold">Moderate</td>
            <td>The event should occur at some time</td>
          </tr>
          <tr>
            <td className="ra-bold">Unlikely</td>
            <td>The event could occur at some time</td>
          </tr>
          <tr>
            <td className="ra-bold">Rare</td>
            <td>The event may only occur in exceptional circumstances</td>
          </tr>
        </tbody>
      </table>
    </div>
   =
  </div>
)}
{currentStep === 9 && (
  <div className="ra-page-content">
    <div className="ra-border-box">
      <div className="ra-step-banner ra-bg-gray ra-bold ra-center">RISK ASSESSMENT MATRIX</div>
      <div className="ra-matrix-title ra-center ra-bold">PRIORITISING RISKS</div>
      <table className="ra-matrix-table">
        <thead>
          <tr>
            <th colSpan="2" rowSpan="2"></th>
            <th colSpan="5" className="ra-bg-light-gray">PROBABILITY</th>
          </tr>
          <tr className="ra-matrix-subheaders">
            <th>ALMOST CERTAIN</th>
            <th>LIKELY</th>
            <th>MODERATE</th>
            <th>UNLIKELY</th>
            <th>RARE</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td rowSpan="5" className="ra-vertical-text ra-bg-light-gray ra-bold">CONSEQUENCE</td>
            <td className="ra-bold">Critical</td>
            <td className="ra-risk-high">High</td>
            <td className="ra-risk-high">High</td>
            <td className="ra-risk-high">High</td>
            <td className="ra-risk-medium">Medium</td>
            <td className="ra-risk-medium">Medium</td>
          </tr>
          <tr>
            <td className="ra-bold">High</td>
            <td className="ra-risk-high">High</td>
            <td className="ra-risk-high">High</td>
            <td className="ra-risk-medium">Medium</td>
            <td className="ra-risk-medium">Medium</td>
            <td className="ra-risk-medium">Medium</td>
          </tr>
          <tr>
            <td className="ra-bold">Medium</td>
            <td className="ra-risk-high">High</td>
            <td className="ra-risk-medium">Medium</td>
            <td className="ra-risk-medium">Medium</td>
            <td className="ra-risk-low">Low</td>
            <td className="ra-risk-low">Low</td>
          </tr>
          <tr>
            <td className="ra-bold">Low</td>
            <td className="ra-risk-medium">Medium</td>
            <td className="ra-risk-medium">Medium</td>
            <td className="ra-risk-low">Low</td>
            <td className="ra-risk-low">Low</td>
            <td className="ra-risk-low">Low</td>
          </tr>
          <tr>
            <td className="ra-bold">Negligible</td>
            <td className="ra-risk-low">Low</td>
            <td className="ra-risk-low">Low</td>
            <td className="ra-risk-low">Low</td>
            <td className="ra-risk-low">Low</td>
            <td className="ra-risk-low">Low</td>
          </tr>
        </tbody>
      </table>
    </div>
    
    
  </div>
)}
{currentStep === 10 && (
  <div className="ra-page-content">
    <div className="ra-border-box">
      <div className="ra-step-banner ra-bg-gray ra-bold ra-center">RISK PRIORITY DEFINITIONS</div>
      <table className="ra-priority-table">
        <thead>
          <tr>
            <th style={{ width: '20%' }}>Risk Priority level</th>
            <th style={{ width: '50%' }}>Definitions of Priority</th>
            <th style={{ width: '30%' }}>Suggested Time Frame for action</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="ra-risk-high ra-bold ra-center">High</td>
            <td className='ra-risk-high ra-bold ra-center'>Situation critical, stop work immediately... Must be fixed today.</td>
            <td className="ra-risk-high ra-bold ra-center">Without undue delay (Now)</td>
          </tr>
          <tr>
            <td className="ra-risk-medium ra-bold ra-center">Medium</td>
            <td className='ra-risk-medium ra-bold ra-center'>It is very important and must be fixed this week.</td>
            <td className="ra-risk-medium ra-bold ra-center">This Week</td>
          </tr>
          <tr>
            <td className="ra-risk-low ra-bold ra-center">Low</td>
            <td className='ra-risk-low ra-bold ra-center'>Is still important but can be dealt with through scheduled maintenance or similar types of programming. However, if the solution is quick and easy then fix it today.Review and/or manage by routine procedures.</td>
            <td className="ra-risk-low ra-bold ra-center">1 - 3 Months</td>
          </tr>
        </tbody>
      </table>
    </div>

  </div>
)}
     
      <div className="ra-nav">
        <button 
          type="button" 
          className="ra-prev" 
          onClick={prevStep}
          disabled={currentStep === 1}
        >
          Previous
        </button>
        
      
        
        {currentStep === 10 ? (
          
          <div></div>
        ) : (
          <button 
            type="button" 
            className="ra-next" 
            onClick={nextStep}
          >
            Next Step
          </button>
        )}
      </div>
    </div>
  );
}


            if (row.type === 'instruction') {
              return <div key={rIdx} className="insa-instruction-row">{row.label}</div>;
            }

            if (row.type === 'instruction-inline') {
              return (
                <div key={rIdx} className="insa-instruction-inline">
                  <span>{row.label}</span>
                  <input type="text" className="insa-inline-input" name={row.name} value={formData[row.name] || ""} onChange={handleChange} />
                  <span>{row.suffix}</span>
                </div>
              );
            }
/* --- ADDED: Form 11 - Disciplinary Case Submission Form --- */
/* --- ADDED: Form 11 - Disciplinary Case Submission Form --- */
if (row.type === 'form11-disciplinary') {
  // Define the default structure
  const defaultDisciplinaryData = {
    currentPage: 1,
    date: '',
    committee: ['', '', '', ''],
    plaintiff: { name: '', job: '', dept: '' },
    defendant: { name: '', job: '', id: '' },
    narrative: { name: '', section: '', job: '', date: '', time: '', location: '' },
    case_description: '',
    offenses: [
      { article: '', details: '', category: '' },
      { article: '', details: '', category: '' },
      { article: '', details: '', category: '' },
      { article: '', details: '', category: '' }
    ],
    witnesses: ['', '', ''],
    documents: ['', '', ''],
    signature: { name: '', job: '' }
  };

  // Get existing data or start with empty object
  const existingData = formData[row.name] || {};
  
  // Merge with defaults to ensure all properties exist
  const disciplinaryData = {
    ...defaultDisciplinaryData,
    ...existingData,
    // Ensure nested objects are properly merged
    plaintiff: { ...defaultDisciplinaryData.plaintiff, ...(existingData.plaintiff || {}) },
    defendant: { ...defaultDisciplinaryData.defendant, ...(existingData.defendant || {}) },
    narrative: { ...defaultDisciplinaryData.narrative, ...(existingData.narrative || {}) },
    signature: { ...defaultDisciplinaryData.signature, ...(existingData.signature || {}) },
    // Ensure arrays exist
    committee: existingData.committee || defaultDisciplinaryData.committee,
    witnesses: existingData.witnesses || defaultDisciplinaryData.witnesses,
    documents: existingData.documents || defaultDisciplinaryData.documents,
    // Ensure offenses array exists and has proper structure
    offenses: (existingData.offenses || defaultDisciplinaryData.offenses).map(offense => ({
      article: '',
      details: '',
      category: '',
      ...offense
    }))
  };

  const setDisciplinaryData = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [row.name]: {
        ...prev[row.name],
        [field]: value
      }
    }));
  };

 const updateDisciplinaryField = (path, value) => {
    const keys = path.split('.');
    const newData = { ...disciplinaryData };
    let current = newData;
    
    for (let i = 0; i < keys.length - 1; i++) {
      if (!current[keys[i]]) current[keys[i]] = {};
      current = current[keys[i]];
    }
    
    current[keys[keys.length - 1]] = value;
    setFormData(prev => ({
      ...prev,
      [row.name]: newData
    }));
  };

  const updateArrayField = (arrayName, index, value) => {
    const newArray = [...(disciplinaryData[arrayName] || [])];
    newArray[index] = value;
    setFormData(prev => ({
      ...prev,
      [row.name]: {
        ...prev[row.name],
        [arrayName]: newArray
      }
    }));
  };

  const updateNestedField = (objName, field, value) => {
    setFormData(prev => ({
      ...prev,
      [row.name]: {
        ...prev[row.name],
        [objName]: {
          ...prev[row.name][objName],
          [field]: value
        }
      }
    }));
  };

  const updateOffense = (index, field, value) => {
    const newOffenses = [...disciplinaryData.offenses];
    newOffenses[index] = { ...newOffenses[index], [field]: value };
    setFormData(prev => ({
      ...prev,
      [row.name]: {
        ...prev[row.name],
        offenses: newOffenses
      }
    }));
  };

  const nextPage = () => {
    const current = disciplinaryData.currentPage || 1;
    if (current < 3) {
      setDisciplinaryData('currentPage', current + 1);
    }
  };

  const prevPage = () => {
    const current = disciplinaryData.currentPage || 1;
    if (current > 1) {
      setDisciplinaryData('currentPage', current - 1);
    }
  };

  const currentPage = disciplinaryData.currentPage || 1;

  return (
    <div key={rIdx} className="form11-discipline-container">
      {/* Form Content */}
      <div className="a4-sheet">
    
        
       

        {/* Page 1 Content */}
        {currentPage === 1 && (
          <div className="body-content">
            <div className="row-right">
              ቀን <input 
                className="dot-in w-160" 
                value={disciplinaryData.date} 
                onChange={(e) => setDisciplinaryData('date', e.target.value)} 
              />
            </div>

            <h3 className="u-bold mt-10">የክስ ማቅረቢያ ሰነድ፡-</h3>
            <p>ለኢንፎርሜሽን መረብ ደህንነት አስተዳደር (ኢመደአ)</p>
            <p>የዲሲፕሊን ኮሚቴ</p>
            <p>ኢመደአ፤</p>

            {/* Committee Members */}
            <div className="committee-grid">
              <p className="ml-240">የዲሲፕሊን ኮሚቴ፡-</p>
              {disciplinaryData.committee.map((member, i) => (
                <div key={i} className="ml-240 flex">
                  <span>{i + 1})</span>
                  <input 
                    className="dot-in flex-1" 
                    value={member} 
                    onChange={(e) => updateArrayField('committee', i, e.target.value)} 
                  />
                </div>
              ))}
            </div>

            {/* Plaintiff and Defendant */}
            <div className="id-fields mt-20">
              <div className="flex">
                <span>ከሳሽ ፡-</span>
                <input 
                  className="dot-in flex-1" 
                  value={disciplinaryData.plaintiff.name} 
                  onChange={(e) => updateNestedField('plaintiff', 'name', e.target.value)} 
                />
              </div>
              <div className="flex ml-40">
                <span>የስራ ኃላፊነት</span>
                <input 
                  className="dot-in flex-1" 
                  value={disciplinaryData.plaintiff.job} 
                  onChange={(e) => updateNestedField('plaintiff', 'job', e.target.value)} 
                />
              </div>
              <div className="flex ml-40">
                የ <input 
                  className="dot-in w-200" 
                  value={disciplinaryData.plaintiff.dept} 
                  onChange={(e) => updateNestedField('plaintiff', 'dept', e.target.value)} 
                /> የስራ ክፍል
              </div>

              <div className="flex mt-15">
                <span>ተከሳሽ፡-</span>
                <input 
                  className="dot-in flex-1" 
                  value={disciplinaryData.defendant.name} 
                  onChange={(e) => updateNestedField('defendant', 'name', e.target.value)} 
                />
              </div>
              <div className="flex ml-40">
                <span>የስራ መደብ</span>
                <input 
                  className="dot-in flex-1" 
                  value={disciplinaryData.defendant.job} 
                  onChange={(e) => updateNestedField('defendant', 'job', e.target.value)} 
                />
              </div>
              <div className="flex ml-40">
                <span>የመታወቂያ ቁጥር</span>
                <input 
                  className="dot-in flex-1" 
                  value={disciplinaryData.defendant.id} 
                  onChange={(e) => updateNestedField('defendant', 'id', e.target.value)} 
                />
              </div>
            </div>

            <p className="legalese underline bold mt-15">
              በኢንፎርሜሽን መረብ ደህንነት አስተዳደር የሰራተኞች መተዳደሪያ ዝርዝር የአፈፃፀም መመሪያ አንቀፅ 32 መሰረት ተሟልቶ የቀረበ የዲሲፕሊን ክስ ፤
            </p>

            {/* Narrative Section */}
            <div className="narrative mt-10">
              አቶ/ወ/ሮ/የት 
              <input 
                className="dot-in w-100" 
                value={disciplinaryData.narrative.name} 
                onChange={(e) => updateNestedField('narrative', 'name', e.target.value)}
              /> 
              በ 
              <input 
                className="dot-in w-100" 
                value={disciplinaryData.narrative.section} 
                onChange={(e) => updateNestedField('narrative', 'section', e.target.value)}
              /> 
              ክፍል ውስጥ በ 
              <input 
                className="dot-in w-120" 
                value={disciplinaryData.narrative.job} 
                onChange={(e) => updateNestedField('narrative', 'job', e.target.value)}
              /> 
              የስራ መደብ ላይ ሲያገለግሉ በ 
              <input 
                className="dot-in w-80" 
                value={disciplinaryData.narrative.date} 
                onChange={(e) => updateNestedField('narrative', 'date', e.target.value)}
              /> 
              ቀን 200 .... ዓ/ም በ 
              <input 
                className="dot-in w-60" 
                value={disciplinaryData.narrative.time} 
                onChange={(e) => updateNestedField('narrative', 'time', e.target.value)}
              /> 
              ሰዓት 
              <input 
                className="dot-in w-80" 
                value={disciplinaryData.narrative.location} 
                onChange={(e) => updateNestedField('narrative', 'location', e.target.value)}
              /> 
              ቦታው በግልፅ / በሚሰሩበት ሥራ ክፍል ውስጥ) ኢንፎርሜሽን መረብ ደህንነት ኤጀንሲ መመሪያ ላይ የተገለፀውን፡-
            </div>

            {/* Case Description */}
            <div className="narrative-box">
              <p>1) ዝርዝር ሁኔታ ይገለፅ</p>
              <textarea 
                className="dot-textarea" 
                rows="4"
                value={disciplinaryData.case_description || ''}
                onChange={(e) => setDisciplinaryData('case_description', e.target.value)}
              ></textarea>
            </div>
          </div>
        )}

        {/* Page 2 Content */}
        {currentPage === 2 && (
          <div className="body-content">
            {disciplinaryData.offenses.map((offense, i) => (
              <div key={i} className="offense-item">
                <p>{i + 1}) ዝርዝር ሁኔታ ይገለፅ፡-</p>
                <textarea 
                  className="dot-textarea" 
                  rows="4"
                  value={offense.details || ''}
                  onChange={(e) => updateOffense(i, 'details', e.target.value)}
                ></textarea>
                <div className="flex">
                  ጥፋት በመድኃል አንቀፅ 
                  <input 
                    className="dot-in w-40" 
                    value={offense.article || ''}
                    onChange={(e) => updateOffense(i, 'article', e.target.value)}
                  /> 
                  ን በመተላለፍ በ 
                  <input 
                    className="dot-in w-60" 
                    value={offense.category || ''}
                    onChange={(e) => updateOffense(i, 'category', e.target.value)}
                  />
                  የዲሲፕሊን ጥፋት ፈፅሟል/ለች::
                </div>
              </div>
            ))}
            
            <div className="legal-footer">
              ስለሆነም በተሳሽ/ዋ ላይ ከላይ የተጠቀሰውን/ኩትን የዲሲፕሊን ጥፋት/ቶች የፈፀመ/ች በመሆኑ እና ይህም ስለመፈፀማቸው ያቀረብናቸው ማስረጃዎች ስለሚያስረዱልን የዲሲፕሊን ኮሚቴው ክሱን ተመልክቶ ተገቢውን የዲሲፕሊን ውሳኔ እንዲሰጥ አመልክታለሁ ::
            </div>
          </div>
        )}

        {/* Page 3 Content */}
        {currentPage === 3 && (
          <div className="body-content">
            {/* Witnesses */}
            <div className="witness-list">
              <h4 className="u-bold underline">የሰው ማስረጃዎች</h4>
              {disciplinaryData.witnesses.map((witness, i) => (
                <div key={i} className="flex">
                  {i + 1}. <input 
                    className="dot-in flex-1" 
                    value={witness} 
                    onChange={(e) => updateArrayField('witnesses', i, e.target.value)} 
                  />
                </div>
              ))}
            </div>

            {/* Documents */}
            <h4 className="u-bold underline mt-40">የሰነድ ማስረጃዎች</h4>
            {disciplinaryData.documents.map((doc, i) => (
              <div key={i} className="flex">
                {i + 1}. <input 
                  className="dot-in flex-1" 
                  value={doc} 
                  onChange={(e) => updateArrayField('documents', i, e.target.value)} 
                />
              </div>
            ))}

            {/* Signature Block */}
            <div className="sig-block">
              <p className="bold underline mb-10">ስለ ከሳሽ</p>
              <div className="sig-row">
                ፊርማ <div className="sig-line"></div>
              </div>
              <div className="sig-row">
                ስም <input 
                  className="dot-in w-200" 
                  value={disciplinaryData.signature.name} 
                  onChange={(e) => updateNestedField('signature', 'name', e.target.value)} 
                />
              </div>
              <div className="sig-row">
                ኃላፊነት ይገለፅ <input 
                  className="dot-in w-200" 
                  value={disciplinaryData.signature.job} 
                  onChange={(e) => updateNestedField('signature', 'job', e.target.value)} 
                />
              </div>
            </div>
          </div>
        )}

      
      </div>

      {/* Navigation - SIMILAR TO FORM 09 */}
      <div className="ra-nav">
        <button 
          type="button" 
          className="ra-prev" 
          onClick={prevPage}
          disabled={currentPage === 1}
        >
          Previous Page
        </button>
        
       
        
        {currentPage === 3 ? (
          <button 
            type="button" 
            className="ra-complete" 
            onClick={() => console.log('Form 11 completed:', disciplinaryData)}
          >
            Complete
          </button>
        ) : (
          <button 
            type="button" 
            className="ra-next" 
            onClick={nextPage}
          >
            Next Page
          </button>
        )}
      </div>
    </div>
  );
} 
            if (row.type === 'marker-group') {
              return (
                <div key={rIdx} className="insa-marker-row">
                  {row.options.map((opt, oIdx) => (
                    <div key={oIdx} className="insa-marker-item" onClick={() => handleToggleMark(opt.name, opt.label)}>
                      <span>{opt.label}</span>
                      <div className="insa-checkbox-box">{formData[opt.name] === "✓" ? "✓" : ""}</div>
                    </div>
                  ))}
                </div>
              );
            }
            

            if (row.type === 'dynamic-table') {
              const tableData = formData[row.name] || row.rows || [];
              return (
                <div key={rIdx} className="insa-dynamic-table-container">
                  <table className="insa-dynamic-table">
                    <thead>
                      <tr>{row.headers.map((h, i) => (<th key={i} className={i === 0 ? "col-title" : i === 1 ? "col-no" : "col-del"}>{h}</th>))}</tr>
                    </thead>
                    <tbody>
                      {tableData.map((dRow, dIdx) => (
                        <tr key={dIdx}>
                          <td><input value={formData[row.name]?.[dIdx]?.docTitle || ""} onChange={(e) => updateDynamicRow(row.name, dIdx, 'docTitle', e.target.value)} /></td>
                          <td><input value={formData[row.name]?.[dIdx]?.docNo || ""} onChange={(e) => updateDynamicRow(row.name, dIdx, 'docNo', e.target.value)} /></td>
                          <td className="insa-delete-btn" onClick={() => {
                            const updatedRows = tableData.filter((_, i) => i !== dIdx);
                            setFormData(prev => ({ ...prev, [row.name]: updatedRows }));
                          }}>✕</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <button type="button" className="insa-add-button" onClick={() => addRow(row.name)}>{row.addButtonLabel}</button>
                </div>
              );
            }

            if (row.type === 'schedule-table') {
              return (
                <div key={rIdx} className="insa-schedule-wrapper">
                  <table className="insa-schedule-table">
                    <thead>
                      <tr>{row.headers.map((h, i) => (<th key={i}><div className="insa-header-amharic">{h.primary}</div><div className="insa-header-english">{h.secondary}</div></th>))}</tr>
                    </thead>
                    <tbody>
                      {row.blocks.map((block, bIdx) => (
                        <tr key={bIdx} className={block.isStatic ? "insa-row-static" : "insa-row-input"}>
                          <td className="insa-col-schedule-title">
                            {block.isStatic ? <div>{block.label}</div> : <input type="text" value={formData[row.name]?.[`${block.time}_title`] || ""} onChange={(e) => updateScheduleCell(row.name, block.time, 'title', e.target.value)} />}
                          </td>
                          <td className="insa-col-schedule-time">
                            {block.dayLabel && <div className="insa-day-header">{block.dayLabel}</div>}
                            <div dangerouslySetInnerHTML={{ __html: block.time }} />
                          </td>
                          <td className="insa-col-schedule-facilitator">
                            {block.isStatic ? <div>{block.label.split(' / ')[1]}</div> : <input type="text" value={formData[row.name]?.[`${block.time}_fac`] || ""} onChange={(e) => updateScheduleCell(row.name, block.time, 'fac', e.target.value)} />}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            }

            if (row.type === 'log-table') {
              const tableData = formData[row.name] || Array.from({ length: 10 }, () => ({}));
              return (
                <div key={rIdx} className="insa-log-table-wrapper">
                  <table className="insa-log-table">
                    <thead>
                      <tr>
                        {row.headers.map((h, i) => (<th key={i}><div className="insa-header-amharic">{h.primary}</div><div className="insa-header-english">{h.secondary}</div></th>))}
                        <th style={{width: '40px'}}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableData.map((rowData, idx) => (
                        <tr key={idx}>
                          <td>{idx + 1}</td>
                          <td><input type="text" value={rowData.fileNo || ""} onChange={(e) => updateLogRow(row.name, idx, 'fileNo', e.target.value)} /></td>
                          <td><input type="text" value={rowData.deliveredTo || ""} onChange={(e) => updateLogRow(row.name, idx, 'deliveredTo', e.target.value)} /></td>
                          <td><input type="date" value={rowData.date || ""} onChange={(e) => updateLogRow(row.name, idx, 'date', e.target.value)} /></td>
                          <td><input type="text" value={rowData.signature || ""} onChange={(e) => updateLogRow(row.name, idx, 'signature', e.target.value)} /></td>
                          <td><input type="text" value={rowData.issuedBy || ""} onChange={(e) => updateLogRow(row.name, idx, 'issuedBy', e.target.value)} /></td>
                          <td><input type="date" value={rowData.returnedDate || ""} onChange={(e) => updateLogRow(row.name, idx, 'returnedDate', e.target.value)} /></td>
                          <td><input type="text" value={rowData.remarks || ""} onChange={(e) => updateLogRow(row.name, idx, 'remarks', e.target.value)} /></td>
                          <td className="insa-delete-btn" onClick={() => removeLogRow(row.name, idx)}>✕</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <button type="button" className="insa-add-button" onClick={() => addLogRow(row.name)}>+ Add New Row</button>
                </div>
              );
            }

            if (row.type === 'records-table') {
              const tableData = formData[row.name] || Array.from({ length: 10 }, () => ({}));
              return (
                <div key={rIdx} className="insa-records-table-wrapper">
                  <table className="insa-records-table">
                    <thead><tr>{row.headers.map((h, i) => (<th key={i}>{h}</th>))}</tr></thead>
                    <tbody>
                      {tableData.map((rowData, idx) => (
                        <tr key={idx}>
                          <td><input type="text" value={rowData.regNo || ""} onChange={(e) => updateLogRow(row.name, idx, 'regNo', e.target.value)} /></td>
                          <td><input type="text" value={rowData.encl || ""} onChange={(e) => updateLogRow(row.name, idx, 'encl', e.target.value)} /></td>
                          <td><input type="text" value={rowData.source || ""} onChange={(e) => updateLogRow(row.name, idx, 'source', e.target.value)} /></td>
                          <td><input type="text" value={rowData.title || ""} onChange={(e) => updateLogRow(row.name, idx, 'title', e.target.value)} /></td>
                          <td><input type="date" value={rowData.dateRec || ""} onChange={(e) => updateLogRow(row.name, idx, 'dateRec', e.target.value)} /></td>
                          <td><input type="text" value={rowData.refTo || ""} onChange={(e) => updateLogRow(row.name, idx, 'refTo', e.target.value)} /></td>
                          <td><input type="text" value={rowData.fileNo || ""} onChange={(e) => updateLogRow(row.name, idx, 'fileNo', e.target.value)} /></td>
                          <td><input type="text" value={rowData.regBy || ""} onChange={(e) => updateLogRow(row.name, idx, 'regBy', e.target.value)} /></td>
                          <td><input type="text" value={rowData.impl || ""} onChange={(e) => updateLogRow(row.name, idx, 'impl', e.target.value)} /></td>
                          <td><input type="text" value={rowData.sign || ""} onChange={(e) => updateLogRow(row.name, idx, 'sign', e.target.value)} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="insa-table-controls">
                    <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
                    <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
                    <span className="insa-control-label">Update rows</span>
                  </div>
                </div>
              );
            }

            if (row.type === 'auth-table') {
              const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
              return (
                <div key={rIdx} className="insa-auth-table-wrapper">
                  <table className="insa-auth-table">
                    <thead><tr>{row.headers.map((h, i) => (<th key={i} className={`auth-col-${i}`}>{h}</th>))}</tr></thead>
                    <tbody>
                      {tableData.map((rowData, idx) => (
                        <tr key={idx}>
                          <td className="auth-sn">{idx + 1}</td>
                          <td><input type="text" value={rowData.records || ""} onChange={(e) => updateLogRow(row.name, idx, 'records', e.target.value)} /></td>
                          <td><input type="text" value={rowData.reasons || ""} onChange={(e) => updateLogRow(row.name, idx, 'reasons', e.target.value)} /></td>
                          <td><input type="text" value={rowData.location || ""} onChange={(e) => updateLogRow(row.name, idx, 'location', e.target.value)} /></td>
                          <td><input type="text" value={rowData.persons || ""} onChange={(e) => updateLogRow(row.name, idx, 'persons', e.target.value)} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="insa-table-controls">
                    <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
                    <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
                    <span className="insa-control-label">UPDATE ROWS</span>
                  </div>
                </div>
              );
            }

            /* --- ADDED: Form 12 - Approved Document Register Table --- */
            if (row.type === 'doc-register-table') {
              const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
              return (
                <div key={rIdx} className="insa-doc-register-wrapper">
                  <table className="insa-doc-register-table">
                    <thead>
                      <tr>
                        {row.headers.map((h, i) => (<th key={i}>{h}</th>))}
                        <th className="insa-no-print" style={{width: '30px'}}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableData.map((rowData, idx) => (
                        <tr key={idx}>
                          <td style={{width: '50px'}}><input type="text" value={rowData.sn || ""} onChange={(e) => updateLogRow(row.name, idx, 'sn', e.target.value)} /></td>
                          <td><input type="text" value={rowData.docTitle || ""} onChange={(e) => updateLogRow(row.name, idx, 'docTitle', e.target.value)} /></td>
                          <td><input type="text" value={rowData.docNumber || ""} onChange={(e) => updateLogRow(row.name, idx, 'docNumber', e.target.value)} /></td>
                          <td><input type="text" value={rowData.issueNumber || ""} onChange={(e) => updateLogRow(row.name, idx, 'issueNumber', e.target.value)} /></td>
                          <td><input type="text" value={rowData.directorate || ""} onChange={(e) => updateLogRow(row.name, idx, 'directorate', e.target.value)} /></td>
                          <td><input type="text" value={rowData.type || ""} onChange={(e) => updateLogRow(row.name, idx, 'type', e.target.value)} /></td>
                          <td><input type="text" value={rowData.remark || ""} onChange={(e) => updateLogRow(row.name, idx, 'remark', e.target.value)} /></td>
                          <td className="insa-delete-btn insa-no-print" onClick={() => removeLogRow(row.name, idx)}>✕</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="insa-table-controls">
                    <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
                    <span className="insa-control-label">Add Row</span>
                  </div>
                </div>
              );
            }

            /* --- ADDED: Form 15 - Planner Table --- */
            if (row.type === 'planner-table') {
              const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
              return (
                <div key={rIdx} className="insa-planner-wrapper">
                  <table className="insa-planner-table">
                    <thead>
                      <tr>
                        <th rowSpan="2">Actual/Potential Non-conformities</th>
                        <th rowSpan="2">NCR No. (if applicable)</th>
                        <th rowSpan="2">Root Causes</th>
                        <th rowSpan="2">Actions to be taken</th>
                        <th rowSpan="2">Specific Date of Realization</th>
                        <th rowSpan="2">Follow-up Date(s)</th>
                        <th rowSpan="2">Responsibility</th>
                        <th colSpan="2">Corrective Action Status</th>
                        <th className="insa-no-print" rowSpan="2" style={{width: '30px'}}></th>
                      </tr>
                      <tr>
                        <th>Closed</th>
                        <th>Not Closed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableData.map((rowData, idx) => (
                        <tr key={idx}>
                          <td><textarea value={rowData.nonConformity || ""} onChange={(e) => updateLogRow(row.name, idx, 'nonConformity', e.target.value)} rows="2" /></td>
                          <td><input type="text" value={rowData.ncrNo || ""} onChange={(e) => updateLogRow(row.name, idx, 'ncrNo', e.target.value)} /></td>
                          <td><textarea value={rowData.rootCauses || ""} onChange={(e) => updateLogRow(row.name, idx, 'rootCauses', e.target.value)} rows="2" /></td>
                          <td><textarea value={rowData.actions || ""} onChange={(e) => updateLogRow(row.name, idx, 'actions', e.target.value)} rows="2" /></td>
                          <td><input type="date" value={rowData.realizationDate || ""} onChange={(e) => updateLogRow(row.name, idx, 'realizationDate', e.target.value)} /></td>
                          <td><input type="text" value={rowData.followUp || ""} onChange={(e) => updateLogRow(row.name, idx, 'followUp', e.target.value)} /></td>
                          <td><input type="text" value={rowData.responsibility || ""} onChange={(e) => updateLogRow(row.name, idx, 'responsibility', e.target.value)} /></td>
                          <td className="insa-col-check"><input type="checkbox" checked={rowData.isClosed || false} onChange={(e) => updateLogRow(row.name, idx, 'isClosed', e.target.checked)} /></td>
                          <td className="insa-col-check"><input type="checkbox" checked={rowData.isNotClosed || false} onChange={(e) => updateLogRow(row.name, idx, 'isNotClosed', e.target.checked)} /></td>
                          <td className="insa-delete-btn insa-no-print" onClick={() => removeLogRow(row.name, idx)}>✕</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="insa-table-controls">
                    <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
                    <span className="insa-control-label">Add Row</span>
                  </div>
                </div>
              );
            }

            /* --- ADDED: Form 16 - Annual Plan Table --- */
            if (row.type === 'annual-plan-table') {
              const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
              const months = ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];
              return (
                <div key={rIdx} className="insa-annual-plan-wrapper">
                  <table className="insa-annual-plan-table">
                    <thead>
                      <tr>
                        <th colSpan="2" rowSpan="2" className="insa-plan-corner-header">
                          <div className="insa-plan-sn-header">S.N.</div>
                          <div className="insa-plan-service-header">Directorate/Service</div>
                        </th>
                        <th colSpan="12" className="insa-plan-year-header">
                          Year: <input type="text" name="planYear" value={formData.planYear || ""} onChange={handleChange} className="insa-plan-year-input" />
                        </th>
                      </tr>
                      <tr>
                        {months.map(m => <th key={m} className="insa-month-col">{m}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {tableData.map((rowData, idx) => (
                        <tr key={idx}>
                          <td className="insa-sn-cell">{idx + 1}</td>
                          <td><input type="text" value={rowData.service || ""} onChange={(e) => updateLogRow(row.name, idx, 'service', e.target.value)} /></td>
                          {months.map(m => (
                            <td key={m}><input type="text" value={rowData[m.toLowerCase()] || ""} onChange={(e) => updateLogRow(row.name, idx, m.toLowerCase(), e.target.value)} /></td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="insa-table-controls">
                    <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
                    <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
                    <span className="insa-control-label">Update rows</span>
                  </div>
                </div>
              );
            }

            /* --- ADDED: Form 17 - Audit Details Row --- */
            if (row.type === 'audit-details-row') {
              return (
                <div key={rIdx} className="insa-table-row">
                  <div className="insa-side-label" style={{ width: '250px', borderRight: '1.5px solid black' }}>{row.label}</div>
                  <div className="insa-table-cell" style={{ padding: '0' }}>
                    {row.isTextarea ? (
                      <textarea name={row.name} value={formData[row.name] || ""} onChange={handleChange} style={{ height: '60px', padding: '10px' }} />
                    ) : (
                      <input type={row.inputType || "text"} name={row.name} value={formData[row.name] || ""} onChange={handleChange} style={{ height: '100%', padding: '0 10px' }} />
                    )}
                  </div>
                </div>
              );
            }

            /* --- ADDED: Form 17 - Audit Plan Table with Footer --- */
            if (row.type === 'audit-plan-table') {
              const tableData = formData[row.name] || Array.from({ length: 4 }, () => ({}));
              return (
                <div key={rIdx} style={{ marginTop: '20px' }}>
                  <div className="insa-instruction-row" style={{ fontWeight: 'bold', padding: '10px 0' }}>8. AUDIT PLAN</div>
                  <table className="insa-dynamic-table">
                    <thead>
                      <tr>{row.headers.map((h, i) => (<th key={i} style={{ width: '25%' }}>{h}</th>))}</tr>
                    </thead>
                    <tbody>
                      {tableData.map((rowData, idx) => (
                        <tr key={idx}>
                          <td><input type="text" value={rowData.place || ""} onChange={(e) => updateLogRow(row.name, idx, 'place', e.target.value)} style={{ height: '60px' }} /></td>
                          <td><input type="text" value={rowData.contact || ""} onChange={(e) => updateLogRow(row.name, idx, 'contact', e.target.value)} /></td>
                          <td><input type="text" value={rowData.dateTime || ""} onChange={(e) => updateLogRow(row.name, idx, 'dateTime', e.target.value)} /></td>
                          <td><input type="text" value={rowData.auditors || ""} onChange={(e) => updateLogRow(row.name, idx, 'auditors', e.target.value)} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="insa-table-controls insa-no-print">
                    <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
                    <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
                    <span className="insa-control-label">Update Audit Rows</span>
                  </div>

                  {/* Footer Logic integrated within the table block for Form 17 */}
                  <div className="insa-table-row" style={{ marginTop: '30px', border: '1.5px solid black' }}>
                    <div className="insa-table-cell" style={{ flex: 2, borderRight: '1.5px solid black' }}>
                      <label className="insa-cell-label">Lead Auditor's Name:</label>
                      <input type="text" name="leadAuditor" value={formData.leadAuditor || ""} onChange={handleChange} style={{ borderBottom: '1px solid black !important', width: '90%', marginTop: '10px' }} />
                    </div>
                    <div className="insa-table-cell" style={{ flex: 1.5, borderRight: '1.5px solid black' }}>
                      <label className="insa-cell-label">Signature:</label>
                      <input type="text" name="leadSig" value={formData.leadSig || ""} onChange={handleChange} style={{ borderBottom: '1px solid black !important', width: '90%', marginTop: '10px' }} />
                    </div>
                    <div className="insa-table-cell" style={{ flex: 1 }}>
                      <label className="insa-cell-label">Date:</label>
                      <input type="date" name="leadDate" value={formData.leadDate || ""} onChange={handleChange} style={{ marginTop: '10px' }} />
                    </div>
                  </div>
                </div>
              );
            }

            /* Form 19 - NCR Header Split (Items 1, 2, 3) --- */
if (row.type === 'ncr-header-split') {
  return (
    <div key={rIdx} className="insa-ncr-header-container">
      <div className="insa-ncr-left">
        <label className="insa-cell-label">{row.left.label}</label>
        <input type="date" name={row.left.name} value={formData[row.left.name] || ""} onChange={handleChange} className="insa-ncr-input" />
      </div>
      <div className="insa-ncr-right">
        <div className="insa-ncr-right-top">
          <label className="insa-cell-label">{row.rightTop.label}</label>
          <input type="text" name={row.rightTop.name} value={formData[row.rightTop.name] || ""} onChange={handleChange} className="insa-ncr-input" />
        </div>
        <div className="insa-ncr-right-bottom">
          <label className="insa-cell-label">{row.rightBottom.label}</label>
          <input type="text" name={row.rightBottom.name} value={formData[row.rightBottom.name] || ""} onChange={handleChange} className="insa-ncr-input" />
        </div>
      </div>
    </div>
  );
}

/* Form 19 - NCR Auditor Table (Item 4) --- */
if (row.type === 'ncr-auditor-table') {
  const tableData = formData[row.name] || Array.from({ length: 3 }, () => ({}));
  return (
    <div key={rIdx} className="insa-ncr-auditor-wrapper">
      <div className="insa-ncr-auditor-label-bar">{row.label}</div>
      <div className="insa-ncr-auditor-grid">
        <table className="insa-auditor-table-main">
          <thead>
            <tr>
              <th>Name</th>
              <th>Signature</th>
            </tr>
          </thead>
          <tbody>
            {tableData.map((d, i) => (
              <tr key={i}>
                <td><input type="text" value={d.name || ""} onChange={(e) => updateLogRow(row.name, i, 'name', e.target.value)} /></td>
                <td><input type="text" value={d.sig || ""} onChange={(e) => updateLogRow(row.name, i, 'sig', e.target.value)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="insa-ncr-date-sidebox">
          <label>{row.sideField.label}</label>
          <input type="date" name={row.sideField.name} value={formData[row.sideField.name] || ""} onChange={handleChange} />
        </div>
      </div>
    </div>
  );
}

/* --- ADDED: Form 20 - Root Cause Analysis Form (5 Whys) --- */
if (row.type === 'form20-root-cause') {
  const form20Data = formData[row.name] || {
    currentStep: 1,
    nonConformity: '',
    whys: [
      { question: '', answer: '' },
      { question: '', answer: '' },
      { question: '', answer: '' },
      { question: '', answer: '' },
      { question: '', answer: '' }
    ]
  };

  const setForm20Data = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [row.name]: {
        ...prev[row.name],
        [field]: value
      }
    }));
  };

  const handleWhyChange = (index, field, value) => {
    const updatedWhys = [...(form20Data.whys || Array(5).fill({ question: '', answer: '' }))];
    updatedWhys[index] = { ...updatedWhys[index], [field]: value };
    setFormData(prev => ({
      ...prev,
      [row.name]: {
        ...prev[row.name],
        whys: updatedWhys
      }
    }));
  };

  const nextStep = () => {
    const current = form20Data.currentStep || 1;
    if (current < 2) {
      setForm20Data('currentStep', current + 1);
    }
  };

  const prevStep = () => {
    const current = form20Data.currentStep || 1;
    if (current > 1) {
      setForm20Data('currentStep', current - 1);
    }
  };

  const currentStep = form20Data.currentStep || 1;

  return (
    <div key={rIdx} className="insa-form20-container">
      {/* Step 1 Content */}
      {currentStep === 1 && (
        <div className="insa-form20-step">
          <div className="insa-form20-grey-strip">Instruction:</div>
          <div className="insa-form20-instruction">
            <ol className="insa-form20-ol">
              <li><strong>Define the Non-conformity:</strong> Start by clearly stating the specific issue you're trying to solve.</li>
              <li><strong>Ask "Why" Five Times (or less):</strong> Begin with the problem statement and ask "Why" this problem happened.
                <ul className="insa-form20-ul">
                  <li>Write down the answer clearly below the problem statement.</li>
                  <li>Based on the answer to the first "Why," ask another "Why" question about that answer.</li>
                  <li>Continue asking "Why" and recording the answers until you reach the root cause.</li>
                </ul>
              </li>
              <li><strong>Identify the Root Cause:</strong> The root cause should be the underlying reason for the problem, not just a symptom.</li>
            </ol>
          </div>

          <div className="insa-form20-grey-strip">5 Whys Technique</div>
          
          <div className="insa-form20-main-area">
            <div className="insa-form20-row">
              <span className="insa-form20-bold">Non-Conformity:</span>
              <textarea 
                className="insa-form20-input-large" 
                rows="1" 
                value={form20Data.nonConformity || ""} 
                onChange={(e) => setForm20Data('nonConformity', e.target.value)} 
              />
            </div>

            {[0, 1, 2].map((i) => (
              <div key={i} className="insa-form20-why-set">
                <div className="insa-form20-row">
                  <span className="insa-form20-bold">{i + 1}. Why</span>
                  <input 
                    className="insa-form20-input-large" 
                    value={form20Data.whys?.[i]?.question || ""} 
                    onChange={(e) => handleWhyChange(i, 'question', e.target.value)} 
                  />
                  <span className="insa-form20-bold">?</span>
                </div>
                <div className="insa-form20-row insa-form20-indent">
                  <span className="insa-form20-bold">Because</span>
                  <textarea 
                    className="insa-form20-input-large insa-form20-two-line" 
                    rows="2" 
                    value={form20Data.whys?.[i]?.answer || ""} 
                    onChange={(e) => handleWhyChange(i, 'answer', e.target.value)} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 2 Content */}
      {currentStep === 2 && (
        <div className="insa-form20-step">
          <div className="insa-form20-main-area">
            {[3, 4].map((i) => (
              <div key={i} className="insa-form20-why-set">
                <div className="insa-form20-row">
                  <span className="insa-form20-bold">{i + 1}. Why</span>
                  <input 
                    className="insa-form20-input-large" 
                    value={form20Data.whys?.[i]?.question || ""} 
                    onChange={(e) => handleWhyChange(i, 'question', e.target.value)} 
                  />
                  <span className="insa-form20-label">?</span>
                </div>
                <div className="insa-form20-row insa-form20-indent">
                  <span className="insa-form20-bold">Because</span>
                  <textarea 
                    className="insa-form20-input-large insa-form20-two-line" 
                    rows="2" 
                    value={form20Data.whys?.[i]?.answer || ""} 
                    onChange={(e) => handleWhyChange(i, 'answer', e.target.value)} 
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="insa-form20-grey-strip">An Example of root cause analysis</div>
          
          <div className="insa-form20-example">
            <p><strong>Non-Conformity:</strong> Non-compliance with documentation requirements for organizational records</p>
            <p><strong>1. Why is there non-compliance with documentation requirements for organizational records?</strong></p>
            <p className="insa-form20-example-indent">• Because the records are not consistently updated and maintained.</p>
            
            <p><strong>2. Why are the records not consistently updated and maintained?</strong></p>
            <p className="insa-form20-example-indent">• Because the secretaries are not following the document control procedure.</p>
            
            <p><strong>3. Why are the secretaries not following the record control procedure?</strong></p>
            <p className="insa-form20-example-indent">• Because they are not fully committed to following record control procedures for records.</p>
            
            <p><strong>4. Why are they not fully committed to following the record control procedure for organizational records?</strong></p>
            <p className="insa-form20-example-indent">• Because all secretaries are not aware of the relevance of the quality management system.</p>
            
            <p><strong>5. Why do secretaries are not aware of the relevance of quality management systems?</strong></p>
            <p className="insa-form20-example-indent">• Because the training has not been prepared for all secretaries</p>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="insa-form20-nav">
        <button 
          type="button" 
          className="insa-form20-btn insa-form20-prev" 
          onClick={prevStep}
          disabled={currentStep === 1}
        >
          previos
        </button>
        
       
        {currentStep === 2? (
          
          <div></div>
        ) : (
          <button 
            type="button" 
            className="insa-form20-btn insa-form20-next" 
            onClick={nextStep}
          >
            Next Step
          </button>
        )}
      
      </div>
    </div>
  );
}

/* --- ADDED: Form 20 - Instruction Block (Grey Box) --- */
if (row.type === 'instruction-block') {
  return (
    <div key={rIdx} className="insa-form20-instruction-container">
      <h4 className="insa-form20-instruction-title">{row.title}</h4>
      <div className="insa-form20-instruction-list">
        {row.content.map((line, lIdx) => (
          <div 
            key={lIdx} 
            className={`insa-form20-instruction-line ${line.startsWith('   ◦') ? 'insa-indent' : ''}`}
          >
            {line}
          </div>
        ))}
      </div>
    </div>
  );
}

/* --- ADDED: Form 20 - Why-Because Pair with Visible Underlines --- */
if (row.type === 'why-because-pair') {
  return (
    <div key={rIdx} className="insa-form20-pair-wrapper">
      {/* Why Line */}
      <div className="insa-form20-row">
        <span className="insa-form20-label">{row.number}. Why:</span>
        <div className="insa-form20-line-container">
          <input 
            type="text" 
            name={row.whyName} 
            className="insa-form20-underline-input"
            value={formData[row.whyName] || ""} 
            onChange={handleChange}
          />
        </div>
        <span className="insa-form20-question-mark">?</span>
      </div>

      {/* Because Line */}
      <div className="insa-form20-row">
        <span className="insa-form20-label">Because:</span>
        <div className="insa-form20-line-container">
          <input 
            type="text" 
            name={row.becauseName} 
            className="insa-form20-underline-input"
            value={formData[row.becauseName] || ""} 
            onChange={handleChange}
          />
        </div>
      </div>
    </div>
  );
}
/* --- Form 21: NC Clearance Tracking Table Renderer --- */
if (row.type === 'dynamic-table-row' && row.name === 'nc_clearance_items') {
  // Ensure we have at least 1 row to start with if formData is empty
  const tableData = formData[row.name] || [{ sn: 1 }];

  return (
    <div key={rIdx} className="insa-f21-container">
      <table className="insa-f21-table">
        <thead>
          {/* Top Level Header with Grouping */}
          <tr>
            <th rowSpan="2" className="insa-f21-sn-col">S/N</th>
            <th rowSpan="2">Date</th>
            <th rowSpan="2">NC No.</th>
            <th rowSpan="2">Dept/ Service</th>
            <th rowSpan="2">NC Description</th>
            <th colSpan="2" className="insa-f21-grouped-header">Root Cause Investigation</th>
            <th rowSpan="2">Management Decision</th>
            <th rowSpan="2">Result</th>
            <th rowSpan="2">Date Closed</th>
            {/* Remove Button Column (Hidden in Print) */}
            <th rowSpan="2" className="insa-no-print insa-f21-action-col">Action</th>
          </tr>
          <tr>
            <th className="insa-f21-sub-header">Start Date</th>
            <th className="insa-f21-sub-header">Finish Date</th>
          </tr>
        </thead>
        <tbody>
          {tableData.map((d, i) => (
            <tr key={i}>
              <td><input type="text" value={d.sn || i + 1} onChange={(e) => updateLogRow(row.name, i, 'sn', e.target.value)} /></td>
              <td><input type="date" value={d.date || ""} onChange={(e) => updateLogRow(row.name, i, 'date', e.target.value)} /></td>
              <td><input type="text" value={d.ncNo || ""} onChange={(e) => updateLogRow(row.name, i, 'ncNo', e.target.value)} /></td>
              <td><input type="text" value={d.deptService || ""} onChange={(e) => updateLogRow(row.name, i, 'deptService', e.target.value)} /></td>
              <td><textarea value={d.ncDescription || ""} onChange={(e) => updateLogRow(row.name, i, 'ncDescription', e.target.value)} /></td>
              <td><input type="date" value={d.rootCauseStart || ""} onChange={(e) => updateLogRow(row.name, i, 'rootCauseStart', e.target.value)} /></td>
              <td><input type="date" value={d.rootCauseFinish || ""} onChange={(e) => updateLogRow(row.name, i, 'rootCauseFinish', e.target.value)} /></td>
              <td><textarea value={d.mgmtDecision || ""} onChange={(e) => updateLogRow(row.name, i, 'mgmtDecision', e.target.value)} /></td>
              <td><input type="text" value={d.result || ""} onChange={(e) => updateLogRow(row.name, i, 'result', e.target.value)} /></td>
              <td><input type="date" value={d.dateClosed || ""} onChange={(e) => updateLogRow(row.name, i, 'dateClosed', e.target.value)} /></td>
              <td className="insa-no-print">
                <button 
                  type="button" 
                  className="insa-remove-row-btn" 
                  onClick={() => removeLogRow(row.name, i)}
                  title="Remove row"
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Add Row Button (Hidden in Print) */}
      <div className="insa-table-controls insa-no-print">
        <button 
          type="button" 
          className="insa-add-row-btn" 
          onClick={() => addLogRow(row.name)}
        >
          + Add
        </button>
      </div>
    </div>
  );
}

/* Form22 renderer code  */
if (row.type === 'witness-summons-final') {
  return (
    <div key={rIdx} className="f22-wrapper">
      {/* Date Header */}
      <div className="f22-header-row">
        <span>{row.labels.dateLabel}</span>
        <input type="text" name="summonsDate" onChange={handleChange} className="f22-underline" style={{ width: '220px' }} />
      </div>

      {/* Recipient */}
      <div className="f22-recipient-row">
        <span>{row.labels.recipientLabel}</span>
        <input type="text" name="recipientName" onChange={handleChange} className="f22-underline" style={{ width: '380px' }} />
      </div>

      {/* Title */}
      <div className="f22-main-title">{row.labels.title}</div>

      {/* Paragraph Body */}
      <div className="f22-content-body">
        {row.labels.orgPrefix} 
        <input type="text" name="orgName" onChange={handleChange} className="f22-underline" style={{ width: '350px' }} />
        {row.labels.defendantPrefix} 
        <input type="text" name="defendantName" onChange={handleChange} className="f22-underline" style={{ width: '280px' }} />
        {row.labels.byWayOf} 
        
        <div className="f22-block-line">
          <input type="text" name="year" onChange={handleChange} className="f22-underline" style={{ width: '100px' }} />
          {row.labels.yearSuffix} 
          <input type="text" name="caseTitle" onChange={handleChange} className="f22-underline" style={{ width: '300px' }} />
          {row.labels.caseSuffix} 
          <input type="text" name="witnessType" onChange={handleChange} className="f22-underline" style={{ width: '120px' }} />
          {row.labels.witnessSuffix}
        </div>

        <div className="f22-block-line">
          {row.labels.statusSuffix} 
          <input type="text" name="appearDate" onChange={handleChange} className="f22-underline" style={{ width: '200px' }} />
          {row.labels.dayLabel} 
          <input type="text" name="appearPlace" onChange={handleChange} className="f22-underline" style={{ width: '150px' }} />
          {row.labels.placeLabel} 
          <input type="text" name="appearTime" onChange={handleChange} className="f22-underline" style={{ width: '120px' }} />
          {row.labels.timeLabel}
        </div>

        <p className="f22-closing-statement">
          ቀርበው የምስክርነት ቃላቸውን እንዲሰጡ ኮሚቴው ይጠይቃል ። ሆኖም ግን ይህን ያላደረጉ ሆነው ሲገኙ ግን በኢመደአ የሰራተኞች መተዳደሪያ ደንብ መሰረት የሚያስጠይቅዎት መሆኑን እንገልፃለን ።
        </p>
      </div>

      {/* Corrected Footer: Line ABOVE Text */}
      <div className="f22-footer-container">
        <div className="f22-sig-line"></div>
        <div className="f22-footer-text">{row.labels.footer}</div>
      </div>
    </div>
  );
}

/* --- ADDED: Form 23 - Complaint Log Table --- */
if (row.type === 'complaint-log-table') {
  const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
  return (
    <div key={rIdx} className="insa-complaint-wrapper">
      <table className="insa-complaint-table">
        <thead>
          <tr>
            <th rowSpan="2">ተ.ቁ</th>
            <th rowSpan="2">የቅሬታ አቅራቢው ተቋም</th>
            <th rowSpan="2">ቅሬታውን ያቀረበው ሰው ስም</th>
            <th colSpan="3">አድራሻ</th>
            <th rowSpan="2">ቅሬታ የቀረበበት አገልግሎት/ምርት</th>
            <th rowSpan="2">የቀረበው ቅሬታ</th>
            <th rowSpan="2">ቅሬታ የቀረበበት ቀን</th>
            <th rowSpan="2">መግለጫ</th>
            <th className="insa-no-print" rowSpan="2" style={{width: '40px'}}></th>
          </tr>
          <tr>
            <th>ከተማ</th>
            <th>ስልክ ቁጥር</th>
            <th>ኢሜይል</th>
          </tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              <td>{idx + 1}</td>
              <td><input type="text" value={rowData.institution || ""} onChange={(e) => updateLogRow(row.name, idx, 'institution', e.target.value)} /></td>
              <td><input type="text" value={rowData.personName || ""} onChange={(e) => updateLogRow(row.name, idx, 'personName', e.target.value)} /></td>
              <td><input type="text" value={rowData.city || ""} onChange={(e) => updateLogRow(row.name, idx, 'city', e.target.value)} /></td>
              <td><input type="text" value={rowData.phone || ""} onChange={(e) => updateLogRow(row.name, idx, 'phone', e.target.value)} /></td>
              <td><input type="text" value={rowData.email || ""} onChange={(e) => updateLogRow(row.name, idx, 'email', e.target.value)} /></td>
              <td><input type="text" value={rowData.serviceProduct || ""} onChange={(e) => updateLogRow(row.name, idx, 'serviceProduct', e.target.value)} /></td>
              <td><textarea value={rowData.complaint || ""} onChange={(e) => updateLogRow(row.name, idx, 'complaint', e.target.value)} rows="1" /></td>
              <td><input type="date" value={rowData.date || ""} onChange={(e) => updateLogRow(row.name, idx, 'date', e.target.value)} /></td>
              <td><textarea value={rowData.remark || ""} onChange={(e) => updateLogRow(row.name, idx, 'remark', e.target.value)} rows="1" /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls">
      <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- Form 24 - Standard Row (Visible Lines) --- */
if (row.type === 'complaint-form-row') {
  return (
    <div key={rIdx} className="insa-complaint-form-row">
      <div className="insa-row-label-container">
        <span className="insa-row-num">{row.number}</span>
        <div className="insa-row-labels">
          <div className="insa-label-am">{row.labelAm}</div>
          <div className="insa-label-en">{row.labelEn}</div>
        </div>
      </div>
      <div className="insa-visible-line-wrapper">
        {row.isTextarea ? (
          <textarea 
            name={row.name} 
            value={formData[row.name] || ""} 
            onChange={handleChange} 
            className="insa-dotted-input"
            rows="2"
          />
        ) : (
          <input 
            type={row.inputType || "text"} 
            name={row.name} 
            value={formData[row.name] || ""} 
            onChange={handleChange} 
            className="insa-dotted-input" 
          />
        )}
      </div>
    </div>
  );
}

/* --- Form 24 - Address Split Row (Visible Lines) --- */
if (row.type === 'complaint-address-row') {
  return (
    <div key={rIdx} className="insa-complaint-form-row">
      <div className="insa-row-label-container">
        <span className="insa-row-num">{row.number}</span>
      </div>
      <div className="insa-address-grid">
        {row.fields.map((field, fIdx) => (
          <div key={fIdx} className="insa-address-field">
            <div className="insa-address-labels">
              <span>{field.labelAm}</span>
              <div className="insa-visible-line-wrapper f24-inline-line">
                <input 
                  type="text" 
                  name={field.name} 
                  value={formData[field.name] || ""} 
                  onChange={handleChange} 
                  className="insa-dotted-input" 
                />
              </div>
            </div>
            <div className="insa-address-sublabel-en">{field.labelEn}</div>
          </div>
        ))}
      </div>
    </div>
  );            
}

/* --- Form 25: Complaint Handling Table --- */
if (row.type === 'complaint-handling-table') {
  const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
  return (
    <div key={rIdx} className="insa-handling-log-wrapper">
      <table className="insa-handling-table">
        <thead>
          <tr>
            <th rowSpan="2">ተ.ቁ</th>
            <th rowSpan="2">ተቋም/የስራ ክፍል</th>
            <th rowSpan="2">የቅሬታ አቅራቢው ስም</th>
            <th colSpan="2">አድራሻ</th>
            <th rowSpan="2">ቅሬታ የቀረበበት አገልግሎት/ምርት</th>
            <th rowSpan="2">የቀረበው ቅሬታ</th>
            <th rowSpan="2">ቅሬታ የቀረበበት ቀን</th>
            <th rowSpan="2">ቅሬታውን በማጣራት የተሰጠ ውሳኔ</th>
            <th rowSpan="2">ውሳኔ የተሰጠበት ቀን</th>
            <th rowSpan="2">ምርመራ</th>
          </tr>
          <tr>
            <th>ከተማ</th>
            <th>ስልክ ቁጥር</th>
          </tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              <td style={{textAlign: 'center'}}>{idx + 1}</td>
              <td><input type="text" value={rowData.dept || ""} onChange={(e) => updateLogRow(row.name, idx, 'dept', e.target.value)} /></td>
              <td><input type="text" value={rowData.name || ""} onChange={(e) => updateLogRow(row.name, idx, 'name', e.target.value)} /></td>
              <td><input type="text" value={rowData.city || ""} onChange={(e) => updateLogRow(row.name, idx, 'city', e.target.value)} /></td>
              <td><input type="text" value={rowData.phone || ""} onChange={(e) => updateLogRow(row.name, idx, 'phone', e.target.value)} /></td>
              <td><input type="text" value={rowData.service || ""} onChange={(e) => updateLogRow(row.name, idx, 'service', e.target.value)} /></td>
              <td><textarea value={rowData.complaint || ""} onChange={(e) => updateLogRow(row.name, idx, 'complaint', e.target.value)} rows="1" /></td>
              <td><input type="date" value={rowData.complaintDate || ""} onChange={(e) => updateLogRow(row.name, idx, 'complaintDate', e.target.value)} /></td>
              <td><textarea value={rowData.decision || ""} onChange={(e) => updateLogRow(row.name, idx, 'decision', e.target.value)} rows="1" /></td>
              <td><input type="date" value={rowData.decisionDate || ""} onChange={(e) => updateLogRow(row.name, idx, 'decisionDate', e.target.value)} /></td>
              <td><input type="text" value={rowData.investigation || ""} onChange={(e) => updateLogRow(row.name, idx, 'investigation', e.target.value)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- Form 25: Footer Verification (Corrected with Visible Lines) --- */
if (row.type === 'footer-verification') {
  return (
    <div key={rIdx} className="insa-footer-verification">
      {row.fields.map((f, fi) => (
        <div key={fi} className="insa-footer-field">
          <label className="insa-footer-label">{f.label}</label>
          {/* Visible line wrapper for the footer inputs */}
          <div className="insa-footer-line-wrapper">
            <input 
              type={f.isDate ? "date" : "text"} 
              name={f.name} 
              value={formData[f.name] || ""} 
              onChange={handleChange} 
              className="insa-clean-input-footer" 
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/* --- Form 26 - Meeting Meta Row (Visible Lines) --- */
if (row.type === 'meeting-meta-row') {
  return (
    <div key={rIdx} className="insa-meeting-meta-container">
      {row.fields.map((f, i) => (
        <div key={i} className="insa-meta-field">
          <div className="insa-meta-labels">
            <span className="am">{f.labelAm}</span>
            {/* Wrapper for the visible solid line */}
            <div className="insa-visible-line-wrapper" style={{ width: '200px' }} >
              <input 
                type="text" 
                name={f.name} 
                value={formData[f.name] || ""} 
                onChange={handleChange} 
                className="insa-meta-input" 
              />
            </div>
          </div>
          <div className="insa-meta-sublabel-en">{f.labelEn}</div>
        </div>
      ))}
    </div>
  );
}

/* --- Form 26 - Meeting Time Row (Visible Lines) --- */
if (row.type === 'meeting-time-row') {
  return (
    <div key={rIdx} className="insa-meeting-time-container">
      <div className="insa-time-block">
        <div className="insa-meta-labels">
          <span className="am">{row.dateField.labelAm}</span>
          <div className="insa-visible-line-wrapper" style={{ width: '200px' }}>
            <input 
              type="date" 
              name={row.dateField.name} 
              value={formData[row.dateField.name] || ""} 
              onChange={handleChange} 
              className="insa-meta-input" 
            />
          </div>
        </div>
        <div className="insa-meta-sublabel-en">{row.dateField.labelEn}</div>
      </div>
      <div className="insa-time-block">
        <div className="insa-meta-labels">
          <span className="am">{row.timeField.labelAm}</span>
          <div className="insa-visible-line-wrapper" style={{ width: '150px' }}>
            <input 
              type="time" 
              name={row.timeField.name} 
              value={formData[row.timeField.name] || ""} 
              onChange={handleChange} 
              className="insa-meta-input" 
            />
          </div>
        </div>
        <div className="insa-meta-sublabel-en">{row.timeField.labelEn}</div>
      </div>
    </div>
  );
}

/* --- Form 26 - Participants Table (Fixed Structure) --- */
if (row.type === 'participants-table') {
  const tableData = formData[row.name] || Array.from({ length: 8 }, () => ({}));
  return (
    <div key={rIdx} className="insa-participants-wrapper">
      <table className="insa-participants-table">
        <thead>
          <tr>
            {row.headers.map((h, i) => (
              <th key={i}>
                <div className="am">{h.am}</div>
                <div className="en">{h.en}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              <td style={{ textAlign: 'center' }}>{idx + 1}</td>
              <td><input type="text" value={rowData.name || ""} onChange={(e) => updateLogRow(row.name, idx, 'name', e.target.value)} /></td>
              <td><input type="text" value={rowData.gender || ""} onChange={(e) => updateLogRow(row.name, idx, 'gender', e.target.value)} /></td>
              <td><input type="text" value={rowData.dept || ""} onChange={(e) => updateLogRow(row.name, idx, 'dept', e.target.value)} /></td>
              <td><input type="text" value={rowData.position || ""} onChange={(e) => updateLogRow(row.name, idx, 'position', e.target.value)} /></td>
              <td><input type="text" value={rowData.phone || ""} onChange={(e) => updateLogRow(row.name, idx, 'phone', e.target.value)} /></td>
              <td><input type="text" value={rowData.email || ""} onChange={(e) => updateLogRow(row.name, idx, 'email', e.target.value)} /></td>
              <td><input type="text" value={rowData.sig || ""} onChange={(e) => updateLogRow(row.name, idx, 'sig', e.target.value)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls insa-no-print">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- ADDED: Form 27 - Document Issuance/Return Log Table --- */
if (row.type === 'issuance-log-table') {
  const tableData = formData[row.name] || Array.from({ length: 6 }, () => ({}));
  return (
    <div key={rIdx} className="insa-issuance-log-wrapper">
      <table className="insa-issuance-table">
        <thead>
          <tr>
            {row.headers.map((h, i) => (
              <th key={i} className={`insa-col-${h.toLowerCase().replace(/[^a-z]/g, '')}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              <td>{idx + 1}</td>
              <td><input type="text" value={rowData.docTitle || ""} onChange={(e) => updateLogRow(row.name, idx, 'docTitle', e.target.value)} /></td>
              <td><input type="text" value={rowData.docNo || ""} onChange={(e) => updateLogRow(row.name, idx, 'docNo', e.target.value)} /></td>
              <td><input type="text" value={rowData.copyNo || ""} onChange={(e) => updateLogRow(row.name, idx, 'copyNo', e.target.value)} /></td>
              <td><input type="text" value={rowData.issuedTo || ""} onChange={(e) => updateLogRow(row.name, idx, 'issuedTo', e.target.value)} /></td>
              <td><input type="date" value={rowData.issuedDate || ""} onChange={(e) => updateLogRow(row.name, idx, 'issuedDate', e.target.value)} /></td>
              <td><input type="text" value={rowData.sign || ""} onChange={(e) => updateLogRow(row.name, idx, 'sign', e.target.value)} /></td>
              <td><input type="date" value={rowData.returnedDate || ""} onChange={(e) => updateLogRow(row.name, idx, 'returnedDate', e.target.value)} /></td>
              <td><input type="text" value={rowData.remark || ""} onChange={(e) => updateLogRow(row.name, idx, 'remark', e.target.value)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls insa-no-print">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- ADDED: Form 28 - File Spine Renderer --- */
if (row.type === 'file-spine-layout') {
  return (
    <div key={rIdx} className="insa-spine-wrapper">
      <div className="insa-spine-visual-container">
        {row.segments.map((segment, sIdx) => (
          <div key={sIdx} className="insa-spine-box">
            <div className="insa-spine-content-area">
              <input
                type="text"
                className="insa-spine-main-input"
                style={{ fontSize: segment.fontSize }}
                placeholder={segment.placeholder}
                value={formData[`${row.name}_${segment.id}`] || ""}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  [`${row.name}_${segment.id}`]: e.target.value 
                }))}
              />
            </div>
            
            {/* Explanatory side labels with arrows as seen in the diagram */}
            <div className="insa-spine-explanation">
              <div className="insa-spine-dashed-arrow">┄┄▶</div>
              <div className="insa-spine-instruction-box">
                <div className="insa-instruction-title">{segment.label}</div>
                <div className="insa-instruction-subtitle">{segment.subLabel}</div>
                <div className="insa-instruction-meta">Font size {segment.fontSize.replace('px', '')}</div>
              </div>
            </div>
          </div>
        ))}
        {/* The finger pull hole found at the bottom of the spine */}
        <div className="insa-spine-finger-hole"></div>
      </div>
    </div>
  );
}

/* --- ADDED: Form 29 - Instruction Box --- */
if (row.type === 'instruction-box') {
  return (
    <div key={rIdx} className="insa-f29-instruction-box">
      <div className="insa-f29-to-line"><strong>{row.label}</strong> ________________________________</div>
      <div className="insa-f29-instruction-text"><strong>{row.text}</strong></div>
    </div>
  );
}

/* --- ADDED: Form 29 - Bold Header Row --- */
if (row.type === 'instruction-row-bold') {
  return <div key={rIdx} className="insa-f29-bold-header">{row.label}</div>;
}

/* --- ADDED: Form 29 - Transmittal Table --- */
if (row.type === 'transmittal-table') {
  const tableData = formData[row.name] || Array.from({ length: 4 }, () => ({}));
  const colKeys = row.headers.map(h => h.toLowerCase().replace(/\s+/g, ''));
  
  return (
    <div key={rIdx} className="insa-f29-table-wrapper">
      <table className="insa-f29-table">
        <thead>
          <tr>{row.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              {colKeys.map((key, kIdx) => (
                <td key={kIdx}>
                  <input 
                    type="text" 
                    value={rowData[key] || ""} 
                    onChange={(e) => updateLogRow(row.name, idx, key, e.target.value)} 
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls insa-no-print">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- ADDED: Form 29 - Tripartite Footer --- */
if (row.type === 'tripartite-footer') {
  return (
    <div key={rIdx} className="insa-f29-footer">
      {row.fields.map((f, i) => (
        <div key={i} className="insa-f29-footer-cell">
          <label>{f.label}</label>
          <input 
            type={f.isDate ? "date" : "text"} 
            name={f.name} 
            value={formData[f.name] || ""} 
            onChange={handleChange} 
          />
        </div>
      ))}
    </div>
  );
}

/* --- ADDED: Form 30 - Disposal Request Table --- */
if (row.type === 'disposal-request-table') {
  const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
  return (
    <div key={rIdx} className="insa-f30-table-container">
      <table className="insa-f30-table">
        <thead>
          <tr>{row.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              <td>{idx + 1}</td>
              <td><input type="text" value={rowData.title || ""} onChange={(e) => updateLogRow(row.name, idx, 'title', e.target.value)} /></td>
              <td><input type="text" value={rowData.id || ""} onChange={(e) => updateLogRow(row.name, idx, 'id', e.target.value)} /></td>
              <td><input type="text" value={rowData.volume || ""} onChange={(e) => updateLogRow(row.name, idx, 'volume', e.target.value)} /></td>
              <td><input type="text" value={rowData.pages || ""} onChange={(e) => updateLogRow(row.name, idx, 'pages', e.target.value)} /></td>
              <td><input type="text" value={rowData.method || ""} onChange={(e) => updateLogRow(row.name, idx, 'method', e.target.value)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls insa-no-print">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- ADDED: Form 30 - Justification Box --- */
if (row.type === 'large-justification-box') {
  return (
    <div key={rIdx} className="insa-f30-justification">
      <div className="insa-f30-justification-label">{row.label}</div>
      <textarea 
        name={row.name} 
        value={formData[row.name] || ""} 
        onChange={handleChange} 
        rows="6"
      />
    </div>
  );
}

/* --- ADDED: Form 30 - Complex Footer --- */
if (row.type === 'requester-complex-footer') {
  return (
    <div key={rIdx} className="insa-f30-footer-grid">
      <div className="insa-f30-footer-title">{row.title}</div>
      <div className="insa-f30-footer-inputs">
        <div className="insa-footer-column-main">
          <div className="insa-footer-input-row"><label>Name:</label><input type="text" name="reqName" value={formData.reqName || ""} onChange={handleChange} /></div>
          <div className="insa-footer-input-row"><label>Designation:</label><input type="text" name="reqDesignation" value={formData.reqDesignation || ""} onChange={handleChange} /></div>
        </div>
        <div className="insa-footer-column">
          <label>Signature:</label>
          <input type="text" name="reqSignature" value={formData.reqSignature || ""} onChange={handleChange} />
        </div>
        <div className="insa-footer-column">
          <label>Date:</label>
          <input type="date" name="reqDate" value={formData.reqDate || ""} onChange={handleChange} />
        </div>
      </div>
    </div>
  );
}

/* --- CONDENSED: Form 31 Renderer --- */
if (row.type === 'communication-plan-table') {
  const tableData = formData[row.name] || Array.from({ length: 10 }, () => ({}));
  
  return (
    <div key={rIdx} className="insa-f31-wrapper">
      <table className="insa-f31-table">
        <thead>
          <tr>{row.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              {row.fields.map((field) => (
                <td key={field}>
                  <textarea 
                    value={rowData[field] || ""} 
                    onChange={(e) => updateLogRow(row.name, idx, field, e.target.value)} 
                    rows="1"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls insa-no-print">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- Form 32: Centered Inline Header --- */
if (row.type === 'centered-inline-header') {
  return (
    <div key={rIdx} className="f32-centered-header-container">
      <div className="f32-header-flex-wrapper">
        {/* The short visible blank line */}
        <div className="f32-short-blank-line">
          <input 
            type="text" 
            name={row.name} 
            value={formData[row.name] || ""} 
            onChange={handleChange} 
            className="f32-inline-input"
          />
        </div>
        
        {/* The static text label */}
        <span className="f32-header-text">{row.label}</span>
      </div>
    </div>
  );
}
/* --- CONDENSED: Form 32 Renderer --- */
if (row.type === 'decision-followup-table') {
  const tableData = formData[row.name] || Array.from({ length: 6 }, () => ({}));
  return (
    <div key={rIdx} className="insa-f32-wrapper">
      <table className="insa-f32-table">
        <thead>
          <tr>{row.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              <td style={{ textAlign: 'center', width: '40px' }}>{idx + 1}</td>
              {row.fields.map((field) => (
                <td key={field}>
                  <textarea 
                    value={rowData[field] || ""} 
                    onChange={(e) => updateLogRow(row.name, idx, field, e.target.value)} 
                    rows="1" 
                    className="insa-f32-textarea" 
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls insa-no-print">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- CONDENSED: Form 33 Renderer --- */
if (row.type === 'qms-analysis-table') {
  const tableData = formData[row.name] || Array.from({ length: 10 }, () => ({}));

  return (
    <div key={rIdx} className="insa-f33-wrapper">
      <table className="insa-f33-table">
        <thead>
          <tr>{row.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              {row.fields.map((field) => (
                <td key={field}>
                  <textarea 
                    value={rowData[field] || ""} 
                    onChange={(e) => updateLogRow(row.name, idx, field, e.target.value)} 
                    rows="1"
                    className="insa-f33-input"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-table-controls insa-no-print">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- Form 34: Risk Evaluation Renderer --- */
if (row.type === 'risk-evaluation-block') {
  return (
    <div key={rIdx} className="insa-f34-container">
      {/* This renders the PART A / PART B title text */}
      <div className="insa-f34-part-title">{row.title}</div>
      
      <table className="insa-f34-table">
        <tbody>
          {row.rows.map((r, i) => (
            <tr key={i}>
              <td className="insa-f34-label-cell">{r.label}</td>
              <td className="insa-f34-content-cell">
                {r.type === 'matrix' && (
                  <div className="insa-f34-matrix-grid">
                    {r.columns.map(col => (
                      <div key={col} className="insa-matrix-item">
                        <div className="insa-matrix-header">{col}</div>
                        <input type="text" className="insa-matrix-input" />
                      </div>
                    ))}
                  </div>
                )}
                
                {r.type === 'options' && (
                  <div className="insa-f34-options-layout">
                    <div className="insa-checkbox-group">
                      {r.options.map((opt, oIdx) => (
                        <label key={oIdx} className="insa-f34-check-label">
                          <input type="checkbox" className="insa-f34-checkbox" />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                    <div className="insa-f34-reasons-area">
                      <div className="insa-reasons-header">Reasons:</div>
                      <textarea className="insa-f34-reasons-text" />
                    </div>
                  </div>
                )}

                {r.type === 'text' && <textarea className="insa-f34-full-textarea" rows="4" />}
                
                {r.type === 'split-text' && (
                  <div className="insa-f34-split-container">
                    {r.subLabels.map(sub => (
                      <div key={sub} className="insa-split-item">
                        <div className="insa-split-header">{sub}:</div>
                        <textarea className="insa-split-textarea" />
                      </div>
                    ))}
                  </div>
                )}

                {r.type === 'single-line' && <input type="text" className="insa-f34-line-input" />}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
/* --- Footer Renderer (Visible Fillable Lines) --- */
if (row.type === 'risk-footer-fillable') {
  return (
    <div key={rIdx} className="insa-f34-footer">
      {row.fields.map(f => (
        <div key={f.name} className="insa-footer-row">
          <span className="insa-footer-label">{f.label}</span>
          {/* Wrapper to ensure the line is always visible */}
          <div className="insa-footer-line-container">
            <input 
              type="text" 
              name={f.name} 
              className="insa-footer-input" 
              value={formData[f.name] || ""}
              onChange={handleChange}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/* --- Form 35: Header Group with Visible Lines --- */
if (row.type === 'f35-header-group') {
  return (
    <div key={rIdx} className="insa-f35-header-container">
      {row.fields.map((f, i) => (
        <div key={i} className="insa-f35-header-row">
          <span className="insa-f35-header-label">{f.label}</span>
          <div className="insa-f35-visible-line">
            <input 
              type="text" 
              name={f.name} 
              value={formData[f.name] || ""} 
              onChange={handleChange} 
              className="insa-f35-header-input" 
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/* --- Form 35: Risk Identification Table --- */
if (row.type === 'f35-identification-grid') {
  const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
  
  return (
    <div key={rIdx} className="insa-f35-wrapper">
      <table className="insa-f35-table">
        <thead>
          <tr>
            <th style={{ width: '60px' }}>{row.columns[0]}</th>
            <th>{row.columns[1]}</th>
            <th>{row.columns[2]}</th>
            <th style={{ width: '30%' }}>{row.columns[3]}</th>
          </tr>
        </thead>
        <tbody>
          {tableData.map((rowData, idx) => (
            <tr key={idx}>
              <td className="insa-f35-sn">{idx + 1}</td>
              <td>
                <textarea 
                  value={rowData.objectives || ""} 
                  onChange={(e) => updateLogRow(row.name, idx, 'objectives', e.target.value)} 
                />
              </td>
              <td>
                <textarea 
                  value={rowData.risk || ""} 
                  onChange={(e) => updateLogRow(row.name, idx, 'risk', e.target.value)} 
                />
              </td>
              <td>
                <textarea 
                  value={rowData.category || ""} 
                  onChange={(e) => updateLogRow(row.name, idx, 'category', e.target.value)} 
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="insa-table-controls insa-no-print">
        <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => removeLogRow(row.name, tableData.length - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- Form 36: Final Renderer (No Top Row + Fillable Footer) --- */
if (row.type === 'f36-main-grid') {
  return (
    <div key={rIdx} className="f36-wrapper">
      <table className="f36-table-final">
        <tbody>
          {/* Row 1: The absolute first row of the table */}
          <tr>
            <td className="f36-num">1</td>
            <td className="f36-label">Dates</td>
            <td colSpan="2" className="f36-cell-no-padding">
              <div className="f36-inner-row">
                <span className="f36-bold">Risk identified or modified</span>
                <input 
                  type="text" 
                  className="f36-date-fillable" 
                  placeholder="DD/MM/YY"
                  name="riskIdentifiedDate"
                  value={formData.riskIdentifiedDate || ""}
                  onChange={handleChange}
                />
              </div>
              <div className="f36-inner-row border-top-black">
                <span className="f36-bold">Target and completion</span>
                <input 
                  type="text" 
                  className="f36-date-fillable" 
                  placeholder="DD/MM/YY"
                  name="targetCompletionDate"
                  value={formData.targetCompletionDate || ""}
                  onChange={handleChange}
                />
              </div>
            </td>
          </tr>

          {/* Rows 2 - 7 Content with Background Lines */}
          {[
            { n: "2", label: "Description of the risk", key: "riskDescription" },
            { n: "3", label: "Risk type", key: "riskType" },
            { n: "4", label: "Likelihood of occurrence", key: "likelihood" },
            { n: "5", label: "Severity of the effect", key: "severity" },
            { n: "6", label: "Countermeasures", key: "countermeasures" },
            { n: "7", label: "Owner", key: "owner" }
          ].map((item) => (
            <tr key={item.n}>
              <td className="f36-num">{item.n}</td>
              <td className="f36-label">{item.label}</td>
              <td colSpan="2" className="f36-lines-cell">
                <textarea 
                  className="f36-textarea-field" 
                  name={item.key}
                  value={formData[item.key] || ""}
                  onChange={handleChange}
                />
                <div className="f36-background-lines">
                  {[...Array(4)].map((_, i) => <div key={i} className="f36-line-bg"></div>)}
                </div>
              </td>
            </tr>
          ))}

          {/* Row 8: Vertically Stacked Risk Status */}
          <tr>
            <td className="f36-num">8</td>
            <td className="f36-label">Risk Status</td>
            <td className="f36-mitigation-col">
              <div className="f36-mit-label">Before existing mitigation</div>
              <div className="f36-mit-label border-top-black">After existing mitigatin</div>
              <div className="f36-mit-label border-top-black">After future mitigation</div>
            </td>
            <td className="f36-mitigation-inputs-col">
              <input type="text" className="f36-status-box" name="statusBefore" value={formData.statusBefore || ""} onChange={handleChange} />
              <input type="text" className="f36-status-box border-top-black" name="statusAfterExisting" value={formData.statusAfterExisting || ""} onChange={handleChange} />
              <input type="text" className="f36-status-box border-top-black" name="statusAfterFuture" value={formData.statusAfterFuture || ""} onChange={handleChange} />
            </td>
          </tr>
        </tbody>
      </table>

      {/* Signature Area (Bottom Right) with long trailing blank lines */}
      <div className="f36-footer-area">
        <div className="f36-signature">
          <span className="f36-sig-label">Compiled by:</span>
          <div className="f36-visible-line-wrapper">
            <input 
              type="text" 
              className="f36-sig-input-line" 
              name="compiledBy" 
              value={formData.compiledBy || ""} 
              onChange={handleChange} 
            />
          </div>
        </div>
        <div className="f36-signature">
          <span className="f36-sig-label">Signature: </span>
          <div className="f36-visible-line-wrapper">
            <input 
              type="text" 
              className="f36-sig-input-line" 
              name="signatureName" 
              value={formData.signatureName || ""} 
              onChange={handleChange} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* -/* --- Form 37: Risk Summary Renderer (External Controls) --- */
if (row.type === 'f37-summary-grid') {
  const rowCount = formData.f37Rows || 4;

  const addRow = () => {
    setFormData({ ...formData, f37Rows: rowCount + 1 });
  };

  const removeRow = () => {
    if (rowCount > 1) {
      setFormData({ ...formData, f37Rows: rowCount - 1 });
    }
  };

  return (
    <div key={rIdx} className="f37-wrapper">
      <table className="f37-table-summary">
        <thead>
          <tr>
            <th rowSpan="2" className="f37-th main-col">Current Risks (Summary)</th>
            <th colSpan="3" className="f37-th status-header">Status</th>
            <th rowSpan="2" className="f37-th trend-col">Trend</th>
          </tr>
          <tr>
            <th className="f37-th sub-col">Before existing mitigation</th>
            <th className="f37-th sub-col">After existing mitigation</th>
            <th className="f37-th sub-col">After future mitigation actions</th>
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, index) => (
            <tr key={index}>
              <td className="f37-td">
                <textarea 
                  className="f37-grid-input" 
                  name={`riskSummary_${index}`} 
                  value={formData[`riskSummary_${index}`] || ""}
                  onChange={handleChange} 
                />
              </td>
              <td className="f37-td">
                <input type="text" name={`before_${index}`} className="f37-grid-input" onChange={handleChange} value={formData[`before_${index}`] || ""} />
              </td>
              <td className="f37-td">
                <input type="text" name={`afterEx_${index}`} className="f37-grid-input" onChange={handleChange} value={formData[`afterEx_${index}`] || ""} />
              </td>
              <td className="f37-td">
                <input type="text" name={`afterFut_${index}`} className="f37-grid-input" onChange={handleChange} value={formData[`afterFut_${index}`] || ""} />
              </td>
              <td className="f37-td">
                <input type="text" name={`trend_${index}`} className="f37-grid-input" onChange={handleChange} value={formData[`trend_${index}`] || ""} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Row Controls: Located Below the Table */}
      <div className="f37-external-controls no-print">
        <button type="button" onClick={addRow} className="f37-control-btn add" title="Add Row">+</button>
        {rowCount > 1 && (
          <button type="button" onClick={removeRow} className="f37-control-btn remove" title="Remove Row">-</button>
        )}
      </div>

{/* --- Form 37: Footer Area with Visible Lines --- */}
<div className="f37-footer-block">
  <div className="f37-sig-wrapper">
    <span className="f37-sig-label">Compiled by:</span>
    {/* Wrapper ensures the blank line is visible even when empty */}
    <div className="f37-visible-line-wrapper">
      <input 
        type="text" 
        className="f37-sig-input-line" 
        name="compiledBy" 
        value={formData.compiledBy || ""} 
        onChange={handleChange} 
      />
    </div>
  </div>
  
  <div className="f37-sig-wrapper">
    <span className="f37-sig-label">Signature:</span>
    <div className="f37-visible-line-wrapper">
      <input 
        type="text" 
        className="f37-sig-input-line" 
        name="signatureName" 
        value={formData.signatureName || ""} 
        onChange={handleChange} 
      />
    </div>
  </div>
</div>
    </div>
  );
}

/* --- Form 38: Concise Service Request Log Renderer --- */
if (row.type === 'f38-service-grid') {
  const rowCount = formData.f38Rows || 8;
  const { columns } = row; // Pull columns from the definition above

  const updateRows = (newCount) => setFormData({ ...formData, f38Rows: newCount });

  return (
    <div key={rIdx} className="f38-wrapper">
      {/* Top Header with Blank Space Line */}
      <div className="f38-dept-header">
        <span className="f38-bold">Department/Service:</span>
        {/* The wrapper ensures the line is always visible */}
       <div className="f38-line-wrapper">
          <input 
           type="text" 
           className="f38-dept-input" 
           name="deptService" 
           value={formData.deptService || ""} 
           onChange={handleChange} 
          />
        </div>
      </div>

      <table className="f38-table">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="f38-th double-border" style={{ width: col.width }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map((col, colIndex) => (
                <td key={colIndex} className="f38-td">
                  {col.key === 'sn' ? (
                    <div className="center-text">{rowIndex + 1}</div>
                  ) : col.isTextArea ? (
                    <textarea 
                      className="f38-grid-textarea" 
                      name={`${col.key}_${rowIndex}`} 
                      onChange={handleChange} 
                      value={formData[`${col.key}_${rowIndex}`] || ""}
                    />
                  ) : (
                    <input 
                      type="text" 
                      className="f38-grid-input" 
                      name={`${col.key}_${rowIndex}`} 
                      onChange={handleChange} 
                      value={formData[`${col.key}_${rowIndex}`] || ""}
                    />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* External Controls */}
      <div className="f38-controls no-print">
        <button type="button" onClick={() => updateRows(rowCount + 1)} className="f38-btn">+</button>
        <button type="button" onClick={() => rowCount > 1 && updateRows(rowCount - 1)} className="f38-btn">-</button>
      </div>
    </div>
  );
}

/* --- Form 39: Acceptance Notification Renderer --- */

// 1. TOP HEADER: TO & DATE (With Visible Line Wrappers)
if (row.type === 'f39-header-area') {
  return (
    <div key={rIdx} className="f39-header-wrapper">
      <div className="f39-top-row">
        <div className="f39-date-block">
          <span className="f39-label">Date:</span>
          <div className="f39-line-wrapper date-line">
            <input 
              type="text" 
              className="f39-header-input" 
              name="topDate" 
              value={formData.topDate || ""} 
              onChange={handleChange} 
            />
          </div>
        </div>
      </div>
      <div className="f39-to-block">
        <span className="f39-label">To:</span>
        <div className="f39-line-wrapper to-line">
          <input 
            type="text" 
            className="f39-header-input" 
            name="recipientTo" 
            value={formData.recipientTo || ""} 
            onChange={handleChange} 
          />
        </div>
      </div>
    </div>
  );
}

// 2. MAIN GRID: DYNAMIC TABLE
if (row.type === 'f39-main-grid') {
  const rowCount = formData.f39Rows || 6; 
  const { columns } = row;
  const updateRows = (newCount) => setFormData({ ...formData, f39Rows: newCount });

  return (
    <div key={rIdx} className="f39-grid-wrapper">
      <table className="f39-main-table">
        <thead>
          <tr>
            {columns.map((col, idx) => (
              <th key={idx} className="f39-th" style={{ width: col.width }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map((col, colIndex) => (
                <td key={colIndex} className="f39-td">
                  {col.key === 'sn' ? (
                    <div className="f39-sn-cell">{rowIndex + 1}</div>
                  ) : (
                    /* Switched to textarea for better multi-line support */
                    <textarea 
                      className="f39-cell-textarea" 
                      name={`${col.key}_${rowIndex}`} 
                      value={formData[`${col.key}_${rowIndex}`] || ""} 
                      onChange={handleChange}
                      rows="1"
                    />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Refined Buttons Below Table */}
      <div className="f39-controls no-print">
        <button 
          type="button" 
          onClick={() => updateRows(rowCount + 1)} 
          className="f39-add-btn"
          title="Add Row"
        >
          +
        </button>
        <button 
          type="button" 
          onClick={() => rowCount > 1 && updateRows(rowCount - 1)} 
          className="f39-remove-btn"
          title="Remove Last Row"
        >
          -
        </button>
      </div>
    </div>
  );
}

// 3. FOOTER: NOTE & FINAL SIGNATURE (With Visible Line Wrappers)
if (row.type === 'f39-footer-note') {
  return (
    <div key={rIdx} className="f39-footer-wrapper">
      <div className="f39-footer-text">
        According to your Order No 
        <div className="f39-inline-line-wrapper">
          <input 
            type="text" 
            className="f39-inline-blank" 
            name="orderNo" 
            value={formData.orderNo || ""} 
            onChange={handleChange} 
          />
        </div>
        date 
        <div className="f39-inline-line-wrapper">
          <input 
            type="text" 
            className="f39-inline-blank" 
            name="orderDate" 
            value={formData.orderDate || ""} 
            onChange={handleChange} 
          />
        </div>
        we are happy to notify you that we have accepted your requirements and can provide the service mentioned above.
      </div>
    </div>
  );
}

/* --- Form 40: Amendment Notification Renderer --- */

// 1. TOP HEADER (To / Date) with Visible Lines
if (row.type === 'f40-header-area') {
  return (
    <div key={rIdx} className="f40-header-wrapper">
      <div className="f40-header-row f40-flex-end">
        <div className="f40-line-wrapper date-width">
          <span className="f40-label">Date:</span>
          <div className="f40-visible-line">
            <input type="text" className="f40-blank-line" name="topDate" onChange={handleChange} value={formData.topDate || ""} />
          </div>
        </div>
      </div>
      <div className="f40-header-row">
        <div className="f40-line-wrapper to-width">
          <span className="f40-label">To:</span>
          <div className="f40-visible-line">
            <input type="text" className="f40-blank-line" name="recipientTo" onChange={handleChange} value={formData.recipientTo || ""} />
          </div>
        </div>
      </div>
    </div>
  );
}

// 2. AMENDMENT GRID (Maintained Structure)
if (row.type === 'f40-main-grid') {
  const rowCount = formData.f40Rows || 10;
  const { columns } = row;
  const updateRows = (newCount) => setFormData({ ...formData, f40Rows: newCount });

  return (
    <div key={rIdx} className="f40-grid-container">
      <table className="f40-table">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="f40-th" style={{ width: col.width }}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map((col, colIdx) => (
                <td key={colIdx} className="f40-td">
                  {col.key === 'sn' ? (
                    <div className="f40-sn-cell">{rowIndex + 1}</div>
                  ) : (
                    <input type="text" className="f40-cell-input" name={`${col.key}_${rowIndex}`} onChange={handleChange} value={formData[`${col.key}_${rowIndex}`] || ""} />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="f40-controls no-print">
        <button type="button" onClick={() => updateRows(rowCount + 1)} className="f40-btn">+</button>
        <button type="button" onClick={() => rowCount > 1 && updateRows(rowCount - 1)} className="f40-btn">-</button>
      </div>
    </div>
  );
}

// 3. FOOTER (Notification & Director Sig) with Visible Lines
if (row.type === 'f40-footer-note') {
  return (
    <div key={rIdx} className="f40-footer-container">
      <div className="f40-note-text">
        According to your order 
        <div className="f40-inline-line-wrapper">
          <input type="text" className="f40-inline-blank" name="orderNo" onChange={handleChange} value={formData.orderNo || ""} />
        </div>
        date 
        <div className="f40-inline-line-wrapper">
          <input type="text" className="f40-inline-blank" name="orderDate" onChange={handleChange} value={formData.orderDate || ""} />
        </div>
        we regret that we are unable to provide the above-mentioned items according to your requirement, 
        but we can provide the same item with the above amended/changed/revised requirement if there is still a need.
      </div>
      
      <div className="f40-sig-area">
        <div className="f40-sig-block">
          <div className="f40-visible-line sig-line">
            <input type="text" className="f40-blank-line" name="directorSig" onChange={handleChange} value={formData.directorSig || ""} />
          </div>
          <div className="f40-sig-label-bottom">Directorate Director</div>
        </div>
      </div>
    </div>
  );
}

/* --- Form 41: Order Rejection Renderer --- */

// 1. TOP HEADER (To / Date) with Visible Blank Lines
if (row.type === 'f41-header-area') {
  return (
    <div key={rIdx} className="f41-header-section">
      <div className="f41-date-row">
        <span className="f41-label">Date:</span>
        <div className="f41-visible-line date-width">
          <input type="text" className="f41-underline-input" name="topDate" onChange={handleChange} value={formData.topDate || ""} />
        </div>
      </div>
      <div className="f41-to-row">
        <span className="f41-label">To:</span>
        <div className="f41-visible-line to-width">
          <input type="text" className="f41-underline-input" name="recipientTo" onChange={handleChange} value={formData.recipientTo || ""} />
        </div>
      </div>
    </div>
  );
}

// 2. REJECTION GRID (Table Structure Maintained)
if (row.type === 'f41-rejection-grid') {
  const rowCount = formData.f41Rows || 10;
  const { columns } = row;
  const updateRows = (newCount) => setFormData({ ...formData, f41Rows: newCount });

  return (
    <div key={rIdx} className="f41-grid-container">
      <table className="f41-main-table">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="f41-th" style={{ width: col.width }}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              <td className="f41-td center-text">{rowIndex + 1}</td>
              <td className="f41-td"><input type="text" className="f41-cell-input" name={`type_${rowIndex}`} onChange={handleChange} value={formData[`type_${rowIndex}`] || ""} /></td>
              <td className="f41-td"><input type="text" className="f41-cell-input" name={`comp_${rowIndex}`} onChange={handleChange} value={formData[`comp_${rowIndex}`] || ""} /></td>
              <td className="f41-td"><input type="text" className="f41-cell-input" name={`cust_${rowIndex}`} onChange={handleChange} value={formData[`cust_${rowIndex}`] || ""} /></td>
              <td className="f41-td"><input type="text" className="f41-cell-input" name={`reason_${rowIndex}`} onChange={handleChange} value={formData[`reason_${rowIndex}`] || ""} /></td>
              <td className="f41-td"><input type="text" className="f41-cell-input" name={`remark_${rowIndex}`} onChange={handleChange} value={formData[`remark_${rowIndex}`] || ""} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="f41-controls no-print">
        <button type="button" className="insa-mini-btn" onClick={() => updateRows(rowCount + 1)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => rowCount > 1 && updateRows(rowCount - 1)}>-</button>
      </div>
    </div>
  );
}

// 3. FOOTER (Notification & Signature) with Visible Blank Lines
if (row.type === 'f41-footer-note') {
  return (
    <div key={rIdx} className="f41-footer-section">
      <div className="f41-note-paragraph">
        According to your order No 
        <div className="f41-inline-line-wrapper">
          <input type="text" className="f41-inline-underline" name="orderNo" onChange={handleChange} value={formData.orderNo || ""} />
        </div>
        date 
        <div className="f41-inline-line-wrapper">
          <input type="text" className="f41-inline-underline" name="orderDate" onChange={handleChange} value={formData.orderDate || ""} />
        </div>
        we kindly notify you that we are unable to provide the service due to the reasons mentioned above.
      </div>
      
      
      <div className="f41-signature-block">
        <div className="f41-sig-line-container">
          <div className="f41-visible-line full-width">
            <input type="text" className="f41-underline-input" name="directorSig" onChange={handleChange} value={formData.directorSig || ""} />
          </div>
          <div className="f41-sig-label">Directorate/Centre Director</div>
        </div>
      </div>
    </div>
  );
}

/* --- Form 42: Customer Requirement Registration Renderer --- */

// 1. TOP HEADER (No / Date) with Visible Lines
if (row.type === 'f42-header-area') {
  return (
    <div key={rIdx} className="f42-header-section">
      <div className="f42-top-right-block">
        <div className="f42-header-line">
          <span>No:</span>
          <div className="f42-visible-line header-width">
            <input type="text" className="f42-underline-input" name="formNo" onChange={handleChange} value={formData.formNo || ""} />
          </div>
        </div>
        <div className="f42-header-line">
          <span>Date:</span>
          <div className="f42-visible-line header-width">
            <input type="text" className="f42-underline-input" name="formDate" onChange={handleChange} value={formData.formDate || ""} />
          </div>
        </div>
      </div>
    </div>
  );
}

// 2. REGISTRATION GRID (Table Structure Maintained)
if (row.type === 'f42-registration-grid') {
  const rowCount = formData.f42Rows || 6;
  const { columns } = row;
  const updateRows = (newCount) => setFormData({ ...formData, f42Rows: newCount });

  return (
    <div key={rIdx} className="f42-grid-container">
      <table className="f42-main-table">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="f42-th" style={{ width: col.width }}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              <td className="f42-td center-text">{rowIndex + 1}</td>
              {columns.slice(1).map((col, colIdx) => (
                <td key={colIdx} className="f42-td">
                  <input 
                    type="text" 
                    className="f42-cell-input" 
                    name={`${col.key}_${rowIndex}`} 
                    onChange={handleChange} 
                    value={formData[`${col.key}_${rowIndex}`] || ""}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="no-print" style={{ marginTop: '10px' }}>
        <button type="button" className="insa-mini-btn" onClick={() => updateRows(rowCount + 1)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => rowCount > 1 && updateRows(rowCount - 1)}>-</button>
      </div>
    </div>
  );
}

// 3. FOOTER (Registered By) with Visible Line
if (row.type === 'f42-footer-area') {
  return (
    <div key={rIdx} className="f42-footer-section">
      <div className="f42-registered-by-wrapper">
        <span className="f42-label">Registered by:</span>
        <div className="f42-visible-line footer-width">
          <input type="text" className="f42-underline-input" name="registeredBy" onChange={handleChange} value={formData.registeredBy || ""} />
        </div>
      </div>
    </div>
  );
}

/* --- Form 43: Customer Satisfaction Report Renderer --- */

// 1. TOP HEADER (Report No / Survey Period / Total Sent)
if (row.type === 'f43-top-header') {
  return (
    <div key={rIdx} className="f43-wrapper">
      <table className="f43-main-table">
        <tbody>
          <tr>
            <td className="f43-label" style={{ width: '15%' }}>Report No.</td>
            <td className="f43-val" style={{ width: '15%' }}>
              <input type="text" name="reportNo" onChange={handleChange} value={formData.reportNo || ""} />
            </td>
            <td className="f43-label" style={{ width: '30%' }}>Survey conducting period:</td>
            <td className="f43-val">
              From <input type="text" className="f43-dot-line" name="periodFrom" onChange={handleChange} value={formData.periodFrom || ""} /> 
              to <input type="text" className="f43-dot-line" name="periodTo" onChange={handleChange} value={formData.periodTo || ""} />
            </td>
          </tr>
          <tr>
            <td className="f43-label" colSpan={2}>Total number of questionnaires sent:</td>
            <td className="f43-val" colSpan={2}>
              <div className="f43-flex-inputs">
                <input type="text" className="border-right" name="sentCount" onChange={handleChange} value={formData.sentCount || ""} />
                <input type="text" className="border-right" name="sentField2" onChange={handleChange} value={formData.sentField2 || ""} />
                <input type="text" name="sentField3" onChange={handleChange} value={formData.sentField3 || ""} />
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

// 2. CHARACTERISTICS RATED LOWER BOX
if (row.type === 'f43-characteristics-box') {
  return (
    <div key={rIdx} className="f43-wrapper">
      <table className="f43-main-table border-top-0">
        <tbody>
          <tr>
            <td className="f43-label" style={{ width: '30%', height: '100px' }}>
              Characteristics rated lower than the aimed value
            </td>
            <td className="f43-val p-0">
              <textarea className="f43-area" name="characteristics" onChange={handleChange} value={formData.characteristics || ""} />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

// 3. CUSTOMER COMPLAINTS BOX
if (row.type === 'f43-complaints-box') {
  return (
    <div key={rIdx} className="f43-wrapper">
      <div className="f43-section-title">Customer Complaints</div>
      <table className="f43-main-table">
        <tbody>
          <tr>
            <td className="f43-label" style={{ width: '20%' }}>The number of reasonable complaints:</td>
            <td className="f43-val"><input type="text" name="complaintCount" onChange={handleChange} value={formData.complaintCount || ""} /></td>
            <td className="f43-val"><input type="text" name="compCol2" onChange={handleChange} value={formData.compCol2 || ""} /></td>
            <td className="f43-val"><input type="text" name="compCol3" onChange={handleChange} value={formData.compCol3 || ""} /></td>
            <td className="f43-val"><input type="text" name="compCol4" onChange={handleChange} value={formData.compCol4 || ""} /></td>
          </tr>
        </tbody>
      </table>
      <div className="f43-section-title border-top-0">Most common complaints</div>
      <textarea className="f43-area border-all" name="commonComplaints" onChange={handleChange} value={formData.commonComplaints || ""} rows={2} />
    </div>
  );
}

// 4. CONCLUSION BOX
if (row.type === 'f43-conclusion-box') {
  return (
    <div key={rIdx} className="f43-wrapper">
      <div className="f43-section-title">Conclusion about customer satisfaction:</div>
      <div className="f43-note">Note: If the number of complaints exceeds the targeted value, ....</div>
      <textarea className="f43-area border-all" name="conclusion" onChange={handleChange} value={formData.conclusion || ""} rows={3} />
    </div>
  );
}

/* --- Form 43: Dual Signature Renderer with Visible Lines --- */
if (row.type === 'f43-dual-signature') {
  const fields = ['Name', 'Sig.', 'Date'];
  return (
    <div key={rIdx} className="f43-sig-container">
      {/* Side 1: Task Force Team Leader */}
      <div className="f43-sig-side">
        <div className="f43-sig-head">Task force team leader</div>
        {fields.map(f => (
          <div key={f} className="f43-sig-row">
            <span className="f43-field-label">{f}:</span>
            <div className="f43-visible-line">
              <input 
                type="text" 
                className="f43-sig-line" 
                name={`leader${f}`} 
                onChange={handleChange} 
                value={formData[`leader${f}`] || ""} 
              />
            </div>
          </div>
        ))}
      </div>

      {/* Side 2: Process Owner */}
      <div className="f43-sig-side">
        <div className="f43-sig-head">Process Owner</div>
        {fields.map(f => (
          <div key={f} className="f43-sig-row">
            <span className="f43-field-label">{f}:</span>
            <div className="f43-visible-line">
              <input 
                type="text" 
                className="f43-sig-line" 
                name={`owner${f}`} 
                onChange={handleChange} 
                value={formData[`owner${f}`] || ""} 
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* --- Form 44: Customer Satisfaction Survey Plan Renderer --- */

// 1. TOP FISCAL YEAR HEADER
if (row.type === 'f44-fiscal-header') {
  return (
    <div key={rIdx} className="f44-fiscal-container">   
      <div className="f44-fiscal-row">
        <span className="f44-label">Ethiopian Fiscal Year (EFY):</span>
         {/* The wrapper ensures the line remains visible in all states */}
          <div className="f44-visible-line-wrapper">
            <input 
             type="text" 
             className="f44-dot-line" 
             name="fiscalYear" 
             onChange={handleChange} 
             value={formData.fiscalYear || ""} 
            />
          </div>
      </div>
    </div>
  );
}

// 2. SURVEY PLAN COMPLEX GRID
if (row.type === 'f44-survey-grid') {
  const rowCount = formData.f44Rows || 6;
  const updateRows = (newCount) => setFormData({ ...formData, f44Rows: newCount });

  return (
    <div key={rIdx} className="f44-grid-container">
      <table className="f44-plan-table">
        <thead>
          {/* Top Level Headers */}
          <tr>
            <th rowSpan={3} className="f44-th" style={{ width: '50px' }}>S.Nº</th>
            <th rowSpan={3} className="f44-th">Activity</th>
            <th rowSpan={3} className="f44-th">Input</th>
            <th colSpan={12} className="f44-th">Duration</th>
            <th rowSpan={3} className="f44-th">Output</th>
          </tr>
          {/* Quarter Level Headers */}
          <tr>
            <th colSpan={3} className="f44-th">1<sup>st</sup> Quarter</th>
            <th colSpan={3} className="f44-th">2<sup>nd</sup> Quarter</th>
            <th colSpan={3} className="f44-th">3<sup>rd</sup> Quarter</th>
            <th colSpan={3} className="f44-th">4<sup>th</sup> Quarter</th>
          </tr>
          {/* Month Level (1,2,3) Headers */}
          <tr>
            {[...Array(4)].map((_, q) => (
              <React.Fragment key={q}>
                <th className="f44-th-small">1</th>
                <th className="f44-th-small">2</th>
                <th className="f44-th-small">3</th>
              </React.Fragment>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              <td className="f44-td center-text">{rowIndex + 1}</td>
              <td className="f44-td"><input type="text" className="f44-cell-input" name={`activity_${rowIndex}`} onChange={handleChange} value={formData[`activity_${rowIndex}`] || ""} /></td>
              <td className="f44-td"><input type="text" className="f44-cell-input" name={`input_${rowIndex}`} onChange={handleChange} value={formData[`input_${rowIndex}`] || ""} /></td>
              {/* 12 Checkbox/Small inputs for months */}
              {[...Array(12)].map((_, mIndex) => (
                <td key={mIndex} className="f44-td-small">
                  <input type="text" className="f44-cell-input center-text" name={`dur_${rowIndex}_${mIndex}`} onChange={handleChange} value={formData[`dur_${rowIndex}_${mIndex}`] || ""} />
                </td>
              ))}
              <td className="f44-td"><input type="text" className="f44-cell-input" name={`output_${rowIndex}`} onChange={handleChange} value={formData[`output_${rowIndex}`] || ""} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      
      <div className="f44-controls no-print">
        <button type="button" className="insa-mini-btn" onClick={() => updateRows(rowCount + 1)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => rowCount > 1 && updateRows(rowCount - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- Form 45: Service Realization Measuring Monitoring Renderer --- */

// 1. MONITORING GRID
if (row.type === 'f45-monitoring-grid') {
  const rowCount = formData.f45Rows || 6;
  const { columns } = row;
  const updateRows = (newCount) => setFormData({ ...formData, f45Rows: newCount });

  return (
    <div key={rIdx} className="f45-grid-container">
      <table className="f45-main-table">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="f45-th">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map((col, colIdx) => (
                <td key={colIdx} className="f45-td">
                  <input 
                    type="text" 
                    className="f45-cell-input" 
                    name={`${col.key}_${rowIndex}`} 
                    onChange={handleChange} 
                    value={formData[`${col.key}_${rowIndex}`] || ""}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      
      {/* Dynamic Row Controls */}
      <div className="f45-controls no-print">
        <button type="button" className="insa-mini-btn" onClick={() => updateRows(rowCount + 1)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => rowCount > 1 && updateRows(rowCount - 1)}>-</button>
      </div>
    </div>
  );
}

// 2. INSTRUCTIONAL FOOTER NOTE
if (row.type === 'f45-instruction-note') {
  return (
    <div key={rIdx} className="f45-footer-note">
      <p>
        *You can divide this table into sections, for different work areas. 
        Each work area can refer to its table to determine measuring and 
        monitoring requirements and acceptance criteria.
      </p>
    </div>
  );
}

/* --- Form 46: Quality Objective and Planning Renderer --- */

/* --- Form 46: Quality Objective Planning Renderer --- */

// 1. DEPARTMENT NAME HEADER
if (row.type === 'f46-dept-header') {
  return (
    <div key={rIdx} className="f46-header">
      <span className="f46-label-gray">Department Name:</span>
      <div className="f46-visible-line-header">
        <input 
          type="text" 
          className="f46-dept-input" 
          name="deptName" 
          onChange={handleChange} 
          value={formData.deptName || ""} 
        />
      </div>
    </div>
  );
}

// 2. OBJECTIVES LIST (Objective -1, Objective -2...)
if (row.type === 'f46-objectives-list') {
  return (
    <div key={rIdx} className="f46-list-container">
      {[...Array(row.count)].map((_, i) => (
        <div key={i} className="f46-obj-item">
          <div className="f46-obj-title">Objective -{i + 1}</div>
          <div className="f46-obj-input-row">
            <span className="f46-arrow">➤</span>
            <div className="f46-visible-line-obj">
              <input 
                type="text" 
                className="f46-full-underline-input" 
                name={`obj_text_${i}`} 
                onChange={handleChange} 
                value={formData[`obj_text_${i}`] || ""}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// 3. PLANNING GRID (The Table)
if (row.type === 'f46-planning-grid') {
  const rowCount = formData.f46Rows || row.initialRows;
  const { columns } = row;
  const updateRows = (newCount) => setFormData({ ...formData, f46Rows: newCount });

  return (
    <div key={rIdx} className="f46-table-wrapper">
      <table className="f46-plan-table">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="f46-th">{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map((col, colIdx) => (
                <td key={colIdx} className="f46-td">
                  <textarea 
                    className="f46-cell-area" 
                    name={`${col.key}_${rowIndex}`} 
                    onChange={handleChange}
                    value={formData[`${col.key}_${rowIndex}`] || ""}
                    rows={3}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      
      <div className="no-print" style={{ marginTop: '10px' }}>
        <button type="button" className="insa-mini-btn" onClick={() => updateRows(rowCount + 1)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => rowCount > 1 && updateRows(rowCount - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- Form 47: Quality Objectives Evaluation Renderer --- */

if (row.type === 'f47-evaluation-grid') {
  const rowCount = formData.f47Rows || 6;
  const { columns } = row;
  
  const updateRows = (newCount) => setFormData({ 
    ...formData, 
    f47Rows: newCount 
  });

  return (
    <div key={rIdx} className="f47-grid-container">
      <table className="f47-main-table">
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="f47-th" style={{ width: col.width }}>
                {/* Splits the label by space to handle the Amharic/English stack */}
                {col.label.split(' ').map((word, index) => (
                  <div key={index}>{word}</div>
                ))}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, rowIndex) => (
            <tr key={rowIndex}>
              <td className="f47-td center-text">{rowIndex + 1}</td>
              {columns.slice(1).map((col, colIdx) => (
                <td key={colIdx} className="f47-td">
                  <textarea 
                    className="f47-cell-input" 
                    name={`${col.key}_${rowIndex}`} 
                    onChange={handleChange}
                    value={formData[`${col.key}_${rowIndex}`] || ""}
                    rows={2}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="insa-mini-btn-container no-print">
        <button type="button" className="insa-mini-btn" onClick={() => updateRows(rowCount + 1)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => rowCount > 1 && updateRows(rowCount - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- Form 48: Trainee Attendance Renderer --- */

// 1. TOP METADATA (Course Info)
if (row.type === 'f48-header-metadata') {
  const fields = [
    { am: "የኮርሱ ርዕስ", en: "Course Title", key: "courseTitle" },
    { am: "ኮርሱ የሚወስደው ጊዜ", en: "Course Duration", key: "courseDuration" },
    { am: "ኮርሱ የሚወስደው ቡድን", en: "Target Group", key: "targetGroup" }
  ];
  return (
    <div key={rIdx} className="f48-meta-container">
      {fields.map((f, i) => (
        <div key={i} className="f48-meta-row">
          <span className="f48-meta-label"><strong>{f.am}</strong> / {f.en}:</span>
          <div className="f48-visible-line-meta">
            <input 
              type="text" 
              className="f48-meta-input" 
              name={f.key} 
              onChange={handleChange} 
              value={formData[f.key] || ""} 
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// 2. COMPLEX ATTENDANCE GRID
if (row.type === 'f48-attendance-grid') {
  const rowCount = formData.f48Rows || 12;
  const updateRows = (newCount) => setFormData({ ...formData, f48Rows: newCount });

  return (
    <div key={rIdx} className="f48-grid-wrapper">
      <table className="f48-table">
        <thead>
          <tr>
            <th rowSpan={3} className="f48-th-small">ተ.ቁ</th>
            <th rowSpan={3} className="f48-th-name">ሙሉ ስም</th>
            <th rowSpan={3} className="f48-th-name">Full Name</th>
            <th rowSpan={3} className="f48-th-small">ፆታ<br/>sex</th>
            <th colSpan={10} className="f48-th-sig">ፊርማ</th>
          </tr>
          <tr>
            {[1, 2, 3, 4, 5].map(day => (
              <th key={day} colSpan={2} className="f48-th-day">ቀን {day}</th>
            ))}
          </tr>
          <tr>
            {[...Array(5)].map((_, i) => (
              <React.Fragment key={i}>
                <th className="f48-th-sub">ጠዋት<br/>/ MR</th>
                <th className="f48-th-sub">ከሰዓት<br/>/ AN</th>
              </React.Fragment>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, r) => (
            <tr key={r}>
              <td className="f48-td center">{r + 1}</td>
              <td className="f48-td"><input type="text" className="f48-cell" name={`nameAm_${r}`} onChange={handleChange} value={formData[`nameAm_${r}`] || ""} /></td>
              <td className="f48-td"><input type="text" className="f48-cell" name={`nameEn_${r}`} onChange={handleChange} value={formData[`nameEn_${r}`] || ""} /></td>
              <td className="f48-td"><input type="text" className="f48-cell center" name={`sex_${r}`} onChange={handleChange} value={formData[`sex_${r}`] || ""} /></td>
              {[...Array(10)].map((_, m) => (
                <td key={m} className="f48-td"><input type="text" className="f48-cell" name={`day_${r}_v_${m}`} onChange={handleChange} value={formData[`day_${r}_v_${m}`] || ""} /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="insa-mini-btn-container no-print">
        <button type="button" className="insa-mini-btn" onClick={() => updateRows(rowCount + 1)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => rowCount > 1 && updateRows(rowCount - 1)}>-</button>
      </div>
    </div>
  );
}

// 3. FOOTER SIGNATURE & NOTES
if (row.type === 'f48-footer-signature') {
  return (
    <div key={rIdx} className="f48-footer">
      <div className="f48-sig-row">
      <div className="f48-sig-block">
          <span className="f48-sig-label">Training Coordinator's Signature:</span>
          <div className="f48-visible-line-sig sig-width">
            <input 
              type="text" 
              className="f48-sig-input" 
              name="coordSig" 
              onChange={handleChange} 
              value={formData.coordSig || ""} 
            />
          </div>
        </div>
        <div className="f48-sig-block">
          <span className="f48-sig-label">Date:</span>
          <div className="f48-visible-line-sig date-width">
            <input 
              type="text" 
              className="f48-sig-input" 
              name="sigDate" 
              placeholder="(YY/MM/DD)" 
              onChange={handleChange} 
              value={formData.sigDate || ""} 
            />
          </div>
        </div>
      </div>
      <div className="f48-notes">
        <strong>Note:</strong> &nbsp;&nbsp; MR: Morning <br/>
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; AN: Afternoon
      </div>
    </div>
  );
}

/* form49 --- Master Record Index Renderer --- */

/* --- Fillable Header with Persistent Visible Lines --- */
if (row.type === 'record-header') {
  return (
    <div key={rIdx} className="mri-header-container">
      {row.fields.map((f, i) => (
        <div key={i} className="mri-header-row">
          <span className="mri-header-label">
            <strong>{f.am}</strong>/{f.en}:
          </span>
          {/* Wrapper ensures the underline is visible even when the input is empty */}
          <div className="mri-visible-line-wrapper">
            <input 
              type="text" 
              className="mri-fill-line" 
              name={f.key} 
              onChange={handleChange} 
              value={formData[f.key] || ""} 
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// 2. MASTER RECORD GRID WITH BUTTONS
if (row.type === 'record-grid') {
  const rowCount = formData.mriRows || row.initialRows;
  const updateRows = (newCount) => setFormData({ ...formData, mriRows: newCount });

  return (
    <div key={rIdx} className="mri-grid-wrapper">
      <table className="mri-table">
        <thead>
          <tr>
            <th rowSpan={2} className="mri-th w-drc">መለያ ኮድ<br/>DRC</th>
            <th rowSpan={2} className="mri-th">የሪከርድ ርዕስ<br/>Record Title</th>
            <th colSpan={2} className="mri-th">የአቀማመጥ ሁኔታ<br/>Storage Media</th>
            <th colSpan={2} className="mri-th">የሚገኝበት ስፍራ<br/>Location</th>
          </tr>
          <tr>
            <th className="mri-th-sub">በወረቀት<br/>Hard</th>
            <th className="mri-th-sub">በኤሌክትሮኒክስ<br/>Electronics</th>
            <th className="mri-th-sub">የክፍል ቁጥር<br/>Room No.</th>
            <th className="mri-th-sub">መደርደሪያ ቁጥር<br/>Shelf No.</th>
          </tr>
        </thead>
        <tbody>
          {[...Array(rowCount)].map((_, r) => (
            <tr key={r}>
              <td className="mri-td"><input type="text" className="mri-input center" name={`drc_${r}`} onChange={handleChange} value={formData[`drc_${r}`] || ""} /></td>
              <td className="mri-td"><input type="text" className="mri-input" name={`title_${r}`} onChange={handleChange} value={formData[`title_${r}`] || ""} /></td>
              <td className="mri-td"><input type="text" className="mri-input center" name={`hard_${r}`} onChange={handleChange} value={formData[`hard_${r}`] || ""} /></td>
              <td className="mri-td"><input type="text" className="mri-input center" name={`elec_${r}`} onChange={handleChange} value={formData[`elec_${r}`] || ""} /></td>
              <td className="mri-td"><input type="text" className="mri-input center" name={`room_${r}`} onChange={handleChange} value={formData[`room_${r}`] || ""} /></td>
              <td className="mri-td"><input type="text" className="mri-input center" name={`shelf_${r}`} onChange={handleChange} value={formData[`shelf_${r}`] || ""} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {/* Dynamic Action Buttons */}
      <div className="insa-mini-btn-container no-print">
        <button type="button" className="insa-mini-btn" onClick={() => updateRows(rowCount + 1)}>+</button>
        <button type="button" className="insa-mini-btn" onClick={() => rowCount > 1 && updateRows(rowCount - 1)}>-</button>
      </div>
    </div>
  );
}

/* --- Form 50: Document Disposal Request Renderer --- */

// 1. TOP RIGHT META (Date & Reference)
if (row.type === 'f50-header-meta') {
  return (
    <div key={rIdx} className="f50-meta-container">
      <div className="f50-meta-row">
        <span className="f50-label">Date</span>
        <div className="f50-visible-line meta-width">
          <input type="text" className="f50-input-field" name="topDate" onChange={handleChange} value={formData.topDate || ""} />
        </div>
      </div>
      <div className="f50-meta-subtext">YY / MM / DD</div>
      <div className="f50-meta-row">
        <span className="f50-label">Reference</span>
        <div className="f50-visible-line meta-width">
          <input type="text" className="f50-input-field" name="referenceNo" onChange={handleChange} value={formData.referenceNo || ""} />
        </div>
      </div>
    </div>
  );
}

// 2. TO & FROM ADDRESS BLOCK
if (row.type === 'f50-address-block') {
  return (
    <div key={rIdx} className="f50-address-container">
      <div className="f50-address-row">
        <span className="f50-label">To:</span>
        <div className="f50-visible-line long-line">
          <input type="text" className="f50-input-field" name="recipientTo" onChange={handleChange} value={formData.recipientTo || ""} />
        </div>
      </div>
      <div className="f50-sub-label">(Approval)</div>
      
      <div className="f50-address-row">
        <span className="f50-label">From:</span>
        <div className="f50-visible-line long-line">
          <input type="text" className="f50-input-field" name="requestorFrom" onChange={handleChange} value={formData.requestorFrom || ""} />
        </div>
      </div>
      <div className="f50-sub-label">(Disposal Requester)</div>
    </div>
  );
}

// 3. DOCUMENT DETAILS (1-3)
if (row.type === 'f50-document-details') {
  const detailFields = [
    { label: "1. Document Title", key: "docTitle" },
    { label: "2. Document No.", key: "docNo" },
    { label: "3. Issue No.", key: "issueNo", short: true }
  ];
  return (
    <div key={rIdx} className="f50-details-container">
      {detailFields.map((f, i) => (
        <div key={i} className="f50-detail-row">
          <span className="f50-label">{f.label}</span>
          <div className={`f50-visible-line ${f.short ? 'short-line' : 'full-line'}`}>
            <input type="text" className="f50-input-field" name={f.key} onChange={handleChange} value={formData[f.key] || ""} />
          </div>
        </div>
      ))}
    </div>
  );
}

// 4. REASONS FOR DISPOSAL (Multiline)
if (row.type === 'f50-disposal-reason') {
  return (
    <div key={rIdx} className="f50-reason-container">
      <div className="f50-reason-header">4. Reasons for Disposal:</div>
      {[...Array(row.lines)].map((_, i) => (
        <div key={i} className="f50-visible-line reason-line">
          <input type="text" className="f50-input-field" name={`reason_line_${i}`} onChange={handleChange} value={formData[`reason_line_${i}`] || ""} />
        </div>
      ))}
    </div>
  );
}

// 5. SIGNATURE FOOTER
if (row.type === 'f50-signature-footer') {
  return (
    <div key={rIdx} className="f50-sig-container">
      <div className="f50-sig-row">
        <div className="f50-sig-block">
          <span className="f50-label">Name</span>
          <div className="f50-visible-line sig-name-width">
            <input type="text" className="f50-input-field" name="footerName" onChange={handleChange} value={formData.footerName || ""} />
          </div>
        </div>
        <div className="f50-sig-block">
          <span className="f50-label">Signature</span>
          <div className="f50-visible-line sig-width">
            <input type="text" className="f50-input-field" name="footerSig" onChange={handleChange} value={formData.footerSig || ""} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* form51--- Row 1: Recipient --- */
if (row.type === 'f51-header-recipient') {
  return (
    <div key={rIdx} className="f51-top-header">
      <div className="f51-flex-align">
        <span className="f51-text-label">ለ</span>
        <input name="f51_recipient" className="insa-blank-line-input f51-long-line" onChange={handleChange} />
      </div>
      <div className="f51-org-title">አመዴአ</div>
    </div>
  );
}

/* --- Row 2: The Two-Column Box (Unwanted inputs removed) --- */
if (row.type === 'f51-divider-box') {
  return (
    <div key={rIdx} className="f51-empty-grid-box">
      <div className="f51-box-partition-left"></div>
      <div className="f51-box-partition-right"></div>
    </div>
  );
}

/* --- Row 3: SUBJECT LINE (Restored) --- */
if (row.type === 'f51-subject-line') {
  return (
    <div key={rIdx} className="f51-subject-center">
      <span className="f51-subject-bold-underlined"><strong>{row.text}</strong></span>
    </div>
  );
}

/* --- Row 4: Body Text --- */
if (row.type === 'f51-body-paragraph') {
  return (
    <div key={rIdx} className="f51-body-content">
      <span>በቀን </span>
      <input name="f51_main_date" className="insa-blank-line-input f51-date-line" onChange={handleChange} />
      <span> ዓ.ም ጽፈው በቀረቡት የዲሲፕሊን ክስ ማመልከቻ ላይ ተጨማሪ ነጥቦችን ለማግኘት ይቻል ዘንድ ከታች በተጠቀሰው ቀን ቦታ በአካል ቀርበው እንዲያስረዱ እንጠይቃለን።</span>
    </div>
  );
}

/* --- Row 5: Appointment Row --- */
if (row.type === 'f51-appointment-row') {
  return (
    <div key={rIdx} className="f51-appt-container">
      <span>የቀጠሮ ቀን፣ ሰዓት እና ቦታ፡- </span>
      <input name="f51_appt_pre" className="insa-blank-line-input f51-small-line" onChange={handleChange} />
      <span>በቀን </span>
      <input name="f51_appt_day" className="insa-blank-line-input f51-small-line" onChange={handleChange} />
      <span> ሰዓት </span>
      <input name="f51_appt_time" className="insa-blank-line-input f51-small-line" onChange={handleChange} />
      <span> ቦታ </span>
      <input name="f51_appt_loc" className="insa-blank-line-input f51-med-line" onChange={handleChange} />
    </div>
  );
}

/* --- Row 6: Footer --- */
if (row.type === 'f51-footer-block') {
  return (
    <div key={rIdx} className="f51-footer-align">
      <div className="f51-closing-phrase">ከሰላምታ ጋር</div>
      <div className="f51-signature-stack">
        <div className="f51-name-row">
          <span>አቶ/ወ/ሮ/ወ/ሪት </span>
          <input name="f51_chair_name" className="insa-blank-line-input f51-med-line" onChange={handleChange} />
        </div>
        <div className="f51-position-label">የዲሲፕሊን ኮሚቴ ሰብሳቢ</div>
      </div>
    </div>
  );
}

/* --- Row 1: Metadata List (Items 1-9) --- */
if (row.type === 'f52-metadata-list') {
  const fields = [
    { id: "dept", am: "የስራ ክፍል", en: "Department" },
    { id: "title", am: "የስብሰባው ርዕስ", en: "Meeting Title" },
    { id: "date", am: "ቀን", en: "Date" },
    { id: "time", am: "ሰዓት", en: "Time" },
    { id: "loc", am: "ቦታ", en: "Location" },
    { id: "medium", am: "ስብሰባው የሚካሄድበት ዘዴ", en: "Medium of the meeting" },
    { id: "purpose", am: "የስብሰባው ዓላማ", en: "Purpose of the Meeting" },
    { id: "attendees", am: "ተሳታፊዎች", en: "Attendees" },
    { id: "agenda", am: "አጀንዳ", en: "Agenda" }
  ];

  return (
    <div key={rIdx} className="f52-metadata-container">
      {fields.map((f, index) => (
        <div key={f.id} className="f52-meta-row">
          <div className="f52-meta-labels">
            <span>{index + 1}. {f.am}</span>
            <span className="f52-en-sub">{f.en}:</span>
          </div>
          <input 
            type="text"
            name={`f52_${f.id}`} 
            className="insa-blank-line-input f52-flex-line cursor-left-align" 
            value={formData[`f52_${f.id}`] || ""}
            onChange={handleChange} 
          />
        </div>
      ))}
    </div>
  );
}

/* --- Row 2: Agenda Table --- */
if (row.type === 'f52-agenda-table') {
  return (
    <div key={rIdx} className="f52-table-wrapper">
      <table className="f52-custom-table">
        <thead>
          <tr>
            <th>ጊዜ <br/> <span>Time</span></th>
            <th>ርዕስ <br/> <span>Topic</span></th>
            <th>አቅራቢ <br/> <span>Presenter</span></th>
            <th>ቆይታ <br/> <span>Duration</span></th>
          </tr>
        </thead>
        <tbody>
          {[1, 2, 3].map((rowNum) => (
            <tr key={rowNum}>
              <td><input name={`f52_t_time_${rowNum}`} className="f52-table-input" onChange={handleChange} /></td>
              <td><input name={`f52_t_topic_${rowNum}`} className="f52-table-input" onChange={handleChange} /></td>
              <td><input name={`f52_t_pres_${rowNum}`} className="f52-table-input" onChange={handleChange} /></td>
              <td><input name={`f52_t_dur_${rowNum}`} className="f52-table-input" onChange={handleChange} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* --- Row 3: Footer Signature --- */
if (row.type === 'f52-footer-signature') {
  return (
    <div key={rIdx} className="f52-footer-container">
      <div className="f52-dept-head-label">
        <strong>የስራ ክፍል ሃላፊ</strong> <br/>
        <span>Department Head</span>
      </div>
      
      <div className="f52-sig-grid">
        <div className="f52-sig-col">
          <div className="f52-sig-row">
            <div className="f52-sig-labels"><span>ስም</span><br/><span>Name</span></div>
            <input name="f52_head_name" className="insa-blank-line-input f51-med-line" onChange={handleChange} />
          </div>
          <div className="f52-sig-row">
            <div className="f52-sig-labels"><span>ፊርማ</span><br/><span>Signature</span></div>
            <input name="f52_head_sig" className="insa-blank-line-input f51-med-line" onChange={handleChange} />
          </div>
          <div className="f52-sig-row">
            <div className="f52-sig-labels"><span>ቀን</span><br/><span>Date</span></div>
            <input name="f51_head_date" className="insa-blank-line-input f51-med-line" onChange={handleChange} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* Form53  */
/* --- ADDED: Form 53 - Section Title --- */
if (row.type === 'f53-section-title') {
  return (
    <h3 key={rIdx} className="f53-section-title">
      {row.title}
    </h3>
  );
}

/* --- ADDED: Form 53 - Single Input Row (Bullet Point) --- */
if (row.type === 'f53-input') {
  return (
    <div key={rIdx} className="f53-row-item">
      <span className="f53-bullet">•</span>
      <label className="f53-field-label">{row.label}:</label>
      <input
        type="text"
        name={row.id}
        className="insa-blank-line-input f53-flex-fill cursor-left-align"
        value={formData[row.id] || ""}
        onChange={handleChange}
        autoComplete="off"
      />
    </div>
  );
}

/* --- ADDED: Form 53 - Double Input Row (Phone & Email) --- */
if (row.type === 'f53-double-input') {
  return (
    <div key={rIdx} className="f53-row-item">
      <span className="f53-bullet">•</span>
      <label className="f53-field-label">{row.label1}:</label>
      <input
        type="text"
        name={row.id1}
        className="insa-blank-line-input f53-phone-width cursor-left-align"
        value={formData[row.id1] || ""}
        onChange={handleChange}
      />
      <label className="f53-field-label-mid">{row.label2}:</label>
      <input
        type="text"
        name={row.id2}
        className="insa-blank-line-input f53-flex-fill cursor-left-align"
        value={formData[row.id2] || ""}
        onChange={handleChange}
      />
    </div>
  );
}

/* --- Inline Input with short line --- */
if (row.type === 'f-inline-input') {
  return (
    <div key={rIdx} className="f-row">
      <label className="f-label">{row.label}</label>
      <input
        type="text"
        className="insa-blank-line-input"
        style={{ width: row.width || '200px' }}
        onChange={handleChange}
      />
    </div>
  );
}

/* --- Numbered lines for Committee Members --- */
if (row.type === 'f-numbered-line') {
  return (
    <div key={rIdx} className="f-numbered-row">
      <span className="f-circle-num">{row.num}</span>
      <input type="text" className="insa-blank-line-input f-short-line" />
    </div>
  );
}

/* --- Discipline Committee Multi-Signature --- */
if (row.type === 'f-committee-sigs') {
  return (
    <div key={rIdx} className="f-sig-container">
      <span className="f-label-bold">{row.label}</span>
      <input type="text" className="insa-blank-line-input f-sig-line" />
      <input type="text" className="insa-blank-line-input f-sig-line" />
      <input type="text" className="insa-blank-line-input f-sig-line" />
    </div>
  );
}

/* Form54  */

/* --- 1. Header & Numbered Committee Members --- */
if (row.type === 'witness-header') {
  return (
    <div key={rIdx} className="f54-section">
      <div className="f54-main-title">{row.title}</div>
      <div className="f54-underline-bold">{row.committeeHeader}</div>
      {row.members.map((m) => (
        <div key={m.key} className="f54-flex-row">
          <span className="f54-num-icon">{m.num}</span>
          <div className="f54-dotted-line-fill">
            <input type="text" name={m.key} onChange={handleChange} value={formData[m.key] || ""} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* --- 2. Witness Demographics --- */
if (row.type === 'witness-info') {
  return (
    <div key={rIdx} className="f54-section">
      <div className="f54-underline-bold">{row.witnessHeader}</div>
      {row.fields.map((f) => (
        <div key={f.key} className="f54-flex-row">
          <label className="f54-label-text">{f.am}</label>
          <div className="f54-dotted-line-fill">
            <input type="text" name={f.key} onChange={handleChange} value={formData[f.key] || ""} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* --- 3. The 10 Visible Statement Lines --- */
if (row.type === 'testimony-block') {
  return (
    <div key={rIdx} className="f54-testimony-container">
      {Array.from({ length: row.lineCount }).map((_, i) => (
        <div key={i} className="f54-full-width-line">
          <input type="text" name={`testimony_line_${i}`} onChange={handleChange} value={formData[`testimony_line_${i}`] || ""} />
        </div>
      ))}
    </div>
  );
}

/* --- 4. Witness Signature (FIXED: Visible Line Added) --- */
if (row.type === 'witness-footer') {
  return (
    <div key={rIdx} className="f54-witness-sig-container">
      <label className="f54-label-text">{row.label}</label>
      <div className="f54-dotted-line-fill f54-sig-width">
        <input type="text" name={row.key} onChange={handleChange} value={formData[row.key] || ""} />
      </div>
    </div>
  );
}

/* --- 5. Committee Signature (3 Side-by-Side Lines) --- */
if (row.type === 'committee-sig-footer') {
  return (
    <div key={rIdx} className="f54-committee-footer">
      <div className="f54-footer-label">{row.label}</div>
      <div className="f54-sig-row-wrapper">
        {Array.from({ length: row.lineCount }).map((_, i) => (
          <div key={i} className="f54-sig-underline">
            <input type="text" name={`committee_sig_${i}`} onChange={handleChange} value={formData[`committee_sig_${i}`] || ""} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* --- Form 55: Memo Grid Layout --- */
if (row.type === 'memo-grid') {
  return (
    <div key={rIdx} className="f55-memo-container">
      {row.fields.map((f) => (
        <div 
          key={f.key} 
          className={`f55-memo-row ${f.isTextArea ? 'f55-row-large' : ''} ${f.wide ? 'f55-wide' : ''}`}
        >
          <div className="f55-memo-label">{f.am}</div>
          <div className="f55-memo-input-box">
            {f.isTextArea ? (
              <textarea
                name={f.key}
                value={formData[f.key] || ""}
                onChange={handleChange}
                className="f55-memo-textarea"
                rows={2}
              />
            ) : (
              <input 
                type="text" 
                name={f.key} 
                value={formData[f.key] || ""} 
                onChange={handleChange} 
              />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

/* Form56 */
/* --- ADDED: Form 53 - Section Title --- */
if (row.type === 'f53-section-title') {
  return (
    <h3 key={rIdx} className="f53-section-title">
      {row.title}
    </h3>
  );
}

/* --- ADDED: Form 53 - Single Input Row (Bullet Point) --- */
if (row.type === 'f53-input') {
  return (
    <div key={rIdx} className="f53-row-item">
      <span className="f53-bullet">•</span>
      <label className="f53-field-label">{row.label}:</label>
      <input
        type="text"
        name={row.id}
        className="insa-blank-line-input f53-flex-fill cursor-left-align"
        value={formData[row.id] || ""}
        onChange={handleChange}
        autoComplete="off"
      />
    </div>
  );
}

/* --- ADDED: Form 53 - Double Input Row (Phone & Email) --- */
if (row.type === 'f53-double-input') {
  return (
    <div key={rIdx} className="f53-row-item">
      <span className="f53-bullet">•</span>
      <label className="f53-field-label">{row.label1}:</label>
      <input
        type="text"
        name={row.id1}
        className="insa-blank-line-input f53-phone-width cursor-left-align"
        value={formData[row.id1] || ""}
        onChange={handleChange}
      />
      <label className="f53-field-label-mid">{row.label2}:</label>
      <input
        type="text"
        name={row.id2}
        className="insa-blank-line-input f53-flex-fill cursor-left-align"
        value={formData[row.id2] || ""}
        onChange={handleChange}
      />
    </div>
  );
}

/* --- Inline Input with short line --- */
if (row.type === 'f-inline-input') {
  return (
    <div key={rIdx} className="f-row">
      <label className="f-label">{row.label}</label>
      <input
        type="text"
        className="insa-blank-line-input"
        style={{ width: row.width || '200px' }}
        onChange={handleChange}
      />
    </div>
  );
}

/* --- Numbered lines for Committee Members --- */
if (row.type === 'f-numbered-line') {
  return (
    <div key={rIdx} className="f-numbered-row">
      <span className="f-circle-num">{row.num}</span>
      <input type="text" className="insa-blank-line-input f-short-line" />
    </div>
  );
}

/* --- Discipline Committee Multi-Signature --- */
if (row.type === 'f-committee-sigs') {
  return (
    <div key={rIdx} className="f-sig-container">
      <span className="f-label-bold">{row.label}</span>
      <input type="text" className="insa-blank-line-input f-sig-line" />
      <input type="text" className="insa-blank-line-input f-sig-line" />
      <input type="text" className="insa-blank-line-input f-sig-line" />
    </div>
  );
}
/* --- ADDED: Form 57 - Process Registration Form --- */
if (row.type === 'process-registration-form') {
  // Complete default data structure
  const defaultForm57Data = {
    currentStep: 1,
    processTitle: '',
    registrationDate: '',
    description: '',
    scope: '',
    ownerName: '',
    ownerDept: '',
    ownerPos: '',
    phone: '',
    email: '',
    primaryStakeholders: '',
    secondaryStakeholders: '',
    processSteps: ['', '', ''],
    processDiagram: null,
    personnel: '',
    tools: '',
    budget: '',
    compliance: '',
    policies: '',
    effectiveDate: '',
    changeMgmt: '',
    notes: '',
    attachments: ''
  };

  // Get current form data with fallback to default
  const currentFormData = formData[row.name];
  const form57Data = currentFormData ? {
    ...defaultForm57Data,
    ...currentFormData,
    // Ensure processSteps is always an array
    processSteps: Array.isArray(currentFormData.processSteps) && currentFormData.processSteps.length > 0 
      ? currentFormData.processSteps 
      : defaultForm57Data.processSteps
  } : defaultForm57Data;

  // Helper to safely update form data
  const updateForm57Field = (field, value) => {
    setFormData(prev => {
      const currentData = prev[row.name] || defaultForm57Data;
      return {
        ...prev,
        [row.name]: {
          ...currentData,
          [field]: value
        }
      };
    });
  };

  // Helper to update process steps
  const updateProcessStep = (index, value) => {
    setFormData(prev => {
      const currentData = prev[row.name] || defaultForm57Data;
      const currentSteps = Array.isArray(currentData.processSteps) 
        ? [...currentData.processSteps] 
        : [...defaultForm57Data.processSteps];
      
      // Ensure array has enough elements
      while (currentSteps.length <= index) {
        currentSteps.push('');
      }
      
      currentSteps[index] = value;
      
      return {
        ...prev,
        [row.name]: {
          ...currentData,
          processSteps: currentSteps
        }
      };
    });
  };

  // Handle file upload
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      updateForm57Field('processDiagram', file);
    }
  };

  // Navigation functions
  const nextStep = () => {
    const current = form57Data.currentStep || 1;
    if (current < 3) {
      updateForm57Field('currentStep', current + 1);
    }
  };

  const prevStep = () => {
    const current = form57Data.currentStep || 1;
    if (current > 1) {
      updateForm57Field('currentStep', current - 1);
    }
  };

  const currentStep = form57Data.currentStep || 1;
  
  // Safely get process steps
  const processSteps = Array.isArray(form57Data.processSteps) 
    ? form57Data.processSteps 
    : defaultForm57Data.processSteps;

  return (
    <div key={rIdx} className="insa-f57-container">
      {/* Step 1 Content */}
      {currentStep === 1 && (
        <div className="insa-f57-step">
          <div className="insa-f57-section-title">1. Process Information</div>
          <div className="insa-f57-row">
            <span className="insa-f57-label">Process Title:</span>
            <input 
              type="text" 
              className="insa-f57-input insa-f57-dotted-input flex-grow" 
              value={form57Data.processTitle || ""}
              onChange={(e) => updateForm57Field('processTitle', e.target.value)}
            />
          </div>
          <div className="insa-f57-row">
            <span className="insa-f57-label">Date of Registration:</span>
            <input 
              type="date" 
              className="insa-f57-input insa-f57-dotted-input w-64" 
              value={form57Data.registrationDate || ""}
              onChange={(e) => updateForm57Field('registrationDate', e.target.value)}
            />
          </div>

          <div className="insa-f57-section-title mt-6">2. Description</div>
          <div className="insa-f57-label mb-2">Process Description:</div>
          <textarea 
            className="insa-f57-textarea h-32" 
            value={form57Data.description || ""}
            onChange={(e) => updateForm57Field('description', e.target.value)}
          ></textarea>
          <div className="insa-f57-row mt-4">
            <span className="insa-f57-label">Scope:</span>
            <input 
              type="text" 
              className="insa-f57-input insa-f57-dotted-input flex-grow" 
              value={form57Data.scope || ""}
              onChange={(e) => updateForm57Field('scope', e.target.value)}
            />
          </div>

          <div className="insa-f57-section-title mt-6">3. Process Owner</div>
          <div className="insa-f57-row">
            <span className="insa-f57-label">Name:</span>
            <input 
              type="text" 
              className="insa-f57-input insa-f57-dotted-input flex-grow" 
              value={form57Data.ownerName || ""}
              onChange={(e) => updateForm57Field('ownerName', e.target.value)}
            />
          </div>
          <div className="insa-f57-row">
            <span className="insa-f57-label">Department:</span>
            <input 
              type="text" 
              className="insa-f57-input insa-f57-dotted-input flex-grow" 
              value={form57Data.ownerDept || ""}
              onChange={(e) => updateForm57Field('ownerDept', e.target.value)}
            />
          </div>
          <div className="insa-f57-row">
            <span className="insa-f57-label">Position:</span>
            <input 
              type="text" 
              className="insa-f57-input insa-f57-dotted-input flex-grow" 
              value={form57Data.ownerPos || ""}
              onChange={(e) => updateForm57Field('ownerPos', e.target.value)}
            />
          </div>
          <div className="insa-f57-row">
            <span className="insa-f57-label">Phone:</span>
            <input 
              type="text" 
              className="insa-f57-input insa-f57-dotted-input w-48 mr-4" 
              value={form57Data.phone || ""}
              onChange={(e) => updateForm57Field('phone', e.target.value)}
            />
            <span className="insa-f57-label">Email:</span>
            <input 
              type="text" 
              className="insa-f57-input insa-f57-dotted-input flex-grow" 
              value={form57Data.email || ""}
              onChange={(e) => updateForm57Field('email', e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Step 2 Content */}
      {currentStep === 2 && (
        <div className="insa-f57-step">
          <div className="insa-f57-section-title">4. Stakeholders</div>
          <div className="insa-f57-label">Primary Stakeholders:</div>
          <textarea 
            className="insa-f57-textarea h-20 mb-4"
            value={form57Data.primaryStakeholders || ""}
            onChange={(e) => updateForm57Field('primaryStakeholders', e.target.value)}
          ></textarea>
          <div className="insa-f57-label">Secondary Stakeholders:</div>
          <textarea 
            className="insa-f57-textarea h-20"
            value={form57Data.secondaryStakeholders || ""}
            onChange={(e) => updateForm57Field('secondaryStakeholders', e.target.value)}
          ></textarea>

          <div className="insa-f57-section-title mt-6">5. Process Flow</div>
          <div className="insa-f57-label mb-2">Process Steps:</div>
          
          {/* Safe rendering of process steps */}
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="insa-f57-row">
              <span className="mr-2">{index + 1}.</span>
              <input 
                type="text" 
                className="insa-f57-input insa-f57-dotted-input flex-grow" 
                value={processSteps[index] || ""}
                onChange={(e) => updateProcessStep(index, e.target.value)}
              />
            </div>
          ))}
          
          <div className="insa-f57-file-upload-container mt-4">
            <div className="insa-f57-label mb-2">Flowchart/Diagram:</div>
            <div className="insa-f57-upload-box">
              <input 
                type="file" 
                id={`processDiagram-${rIdx}`}
                accept="image/*,.pdf" 
                className="hidden-file-input"
                onChange={handleFileUpload}
              />
              <label htmlFor={`processDiagram-${rIdx}`} className="insa-f57-upload-label">
                <span className="upload-icon">📁</span>
                {form57Data.processDiagram && typeof form57Data.processDiagram === 'object' 
                  ? form57Data.processDiagram.name 
                  : "Click to upload Flowchart or Diagram"}
              </label>
            </div>
            <p className="insa-f57-upload-note">
              Attach or insert a flowchart or diagram if available
            </p>
          </div>

          <div className="insa-f57-section-title mt-6">6. Resources Required</div>
          <div className="insa-f57-row">
            <span className="insa-f57-label">Personnel:</span>
            <input 
              type="text" 
              className="insa-f57-input insa-f57-dotted-input flex-grow" 
              value={form57Data.personnel || ""}
              onChange={(e) => updateForm57Field('personnel', e.target.value)}
            />
          </div>
          <div className="insa-f57-row">
            <span className="insa-f57-label">Tools/Equipment:</span>
            <input 
              type="text" 
              className="insa-f57-input insa-f57-dotted-input flex-grow" 
              value={form57Data.tools || ""}
              onChange={(e) => updateForm57Field('tools', e.target.value)}
            />
          </div>
          <div className="insa-f57-row">
            <span className="insa-f57-label">Budget:</span>
            <input 
              type="text" 
              className="insa-f57-input insa-f57-dotted-input flex-grow" 
              value={form57Data.budget || ""}
              onChange={(e) => updateForm57Field('budget', e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Step 3 Content */}
      {currentStep === 3 && (
        <div className="insa-f57-step">
          <div className="insa-f57-section-title">7. Compliance and Standards</div>
          <div className="insa-f57-row">
            <span className="insa-f57-label">Regulatory Compliance:</span>
            <input 
              type="text" 
              className="insa-f57-input insa-f57-dotted-input flex-grow" 
              value={form57Data.compliance || ""}
              onChange={(e) => updateForm57Field('compliance', e.target.value)}
            />
          </div>
          <div className="insa-f57-row">
            <span className="insa-f57-label">Standards/Policies:</span>
            <input 
              type="text" 
              className="insa-f57-input insa-f57-dotted-input flex-grow" 
              value={form57Data.policies || ""}
              onChange={(e) => updateForm57Field('policies', e.target.value)}
            />
          </div>

          <div className="insa-f57-section-title mt-6">8. Implementation Plan</div>
          <div className="insa-f57-row">
            <span className="insa-f57-label">Effective Date:</span>
            <input 
              type="date" 
              className="insa-f57-input insa-f57-dotted-input w-64" 
              value={form57Data.effectiveDate || ""}
              onChange={(e) => updateForm57Field('effectiveDate', e.target.value)}
            />
          </div>
          <div className="insa-f57-row">
            <span className="insa-f57-label">Change Management:</span>
            <input 
              type="text" 
              className="insa-f57-input insa-f57-dotted-input flex-grow" 
              value={form57Data.changeMgmt || ""}
              onChange={(e) => updateForm57Field('changeMgmt', e.target.value)}
            />
          </div>

          <div className="insa-f57-section-title mt-6">9. Additional Notes</div>
          <textarea 
            className="insa-f57-textarea h-24" 
            placeholder="Include any other relevant information or special instructions..."
            value={form57Data.notes || ""}
            onChange={(e) => updateForm57Field('notes', e.target.value)}
          ></textarea>

          <div className="insa-f57-section-title mt-6">10. Attachments</div>
        <div className="insa-f57-upload-box">
              <input 
                type="file" 
                id={`processDiagram-${rIdx}`}
                accept="image/*,.pdf" 
                className="hidden-file-input"
                onChange={handleFileUpload}
              />
              <label htmlFor={`processDiagram-${rIdx}`} className="insa-f57-upload-label">
                <span className="upload-icon">📁</span>
                {form57Data.processDiagram && typeof form57Data.processDiagram === 'object' 
                  ? form57Data.processDiagram.name 
                  : "Click to upload Flowchart or Diagram"}
              </label>
            </div>
          <textarea 
            className="insa-f57-textarea h-20" 
            placeholder="List any documents, flowcharts, or other attachments relevant to the process"
            value={form57Data.attachments || ""}
            onChange={(e) => updateForm57Field('attachments', e.target.value)}
          ></textarea>

          <div className="insa-f57-seal-container">
            <div className="insa-f57-seal-text">(Administration Seal)</div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="insa-f57-navigation-bar">
        {currentStep > 1 && (
          <button 
            type="button" 
            className="insa-f57-nav-btn insa-f57-prev" 
            onClick={prevStep}
          >
            PREVIOUS PAGE
          </button>
        )}
        
        <div className="insa-f57-page-info">
          Page {currentStep} of 3
        </div>
        
        {currentStep < 3 ? (
          <button 
            type="button" 
            className="insa-f57-nav-btn insa-f57-next" 
            onClick={nextStep}
          >
            NEXT PAGE
          </button>
        ) : (
          <button 
            type="button" 
            className="insa-f57-nav-btn insa-f57-submit" 
            onClick={() => console.log('Form 57 Submitted:', form57Data)}
          >
            SUBMIT FORM
          </button>
        )}
      </div>
    </div>
  );
}
/* --- ADDED: Form 58 - Communication Report Form --- */
/* --- ADDED: Form 58 - Communication Report Form --- */
if (row.type === 'communication-report-form') {
  const defaultForm58Data = {
    currentStep: 1,
    // Page 1 fields
    reportTitle: '',
    preparedBy: '',
    preparedDate: '',
    department: '',
    position: '',
    communicationType: '',
    communicationDate: '',
    communicationTime: '',
    subject: '',
    sender: '',
    recipients: '',
    ccTo: '',
    // Page 2 fields
    summary: '',
    keyPoints: '',
    decisions: '',
    attachments: [], 
    attachmentDescription: '',
    followUpRequired: 'no',
    nextSteps: ''
  };

  // Get current form data with fallback to default
  const currentFormData = formData[row.name];
  const form58Data = currentFormData ? { ...defaultForm58Data, ...currentFormData } : defaultForm58Data;

  // Ensure attachments is always an array
  const attachments = Array.isArray(form58Data.attachments) ? form58Data.attachments : [];

  // Helper to update form data
  const updateForm58Field = (field, value) => {
    setFormData(prev => {
      const currentData = prev[row.name] || defaultForm58Data;
      return {
        ...prev,
        [row.name]: {
          ...currentData,
          [field]: value
        }
      };
    });
  };

  // Handle file upload
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      const updatedAttachments = [...attachments, ...files.map(file => ({
        name: file.name,
        size: file.size,
        type: file.type,
        file: file
      }))];
      updateForm58Field('attachments', updatedAttachments);
      // Reset file input
      e.target.value = '';
    }
  };

  // Remove attachment
  const removeAttachment = (index) => {
    const updatedAttachments = [...attachments];
    updatedAttachments.splice(index, 1);
    updateForm58Field('attachments', updatedAttachments);
  };

  // Navigation functions
  const nextStep = () => {
    const current = form58Data.currentStep || 1;
    if (current < 2) {
      updateForm58Field('currentStep', current + 1);
    }
  };

  const prevStep = () => {
    const current = form58Data.currentStep || 1;
    if (current > 1) {
      updateForm58Field('currentStep', current - 1);
    }
  };

  const currentStep = form58Data.currentStep || 1;

  return (
    <div key={rIdx} className="insa-f58-container">
      {/* Step 1 Content */}
      {currentStep === 1 && (
        <div className="insa-f58-step">
          {/* Section 1: Report Information */}
          <div className="insa-f58-section-title">1. Report Information</div>
          <div className="insa-f58-row">
            <span className="insa-f58-label">Report Title:</span>
            <input 
              type="text" 
              className="insa-f58-input insa-f58-dotted-input flex-grow" 
              value={form58Data.reportTitle || ""}
              onChange={(e) => updateForm58Field('reportTitle', e.target.value)}
            />
          </div>
           <div className="insa-f58-row">
              <span className="insa-f58-label">Date of REPORT:</span>
              <input 
                type="date" 
                className="insa-f58-input insa-f58-dotted-input flex-grow" 
                value={form58Data.preparedDate || ""}
                onChange={(e) => updateForm58Field('preparedDate', e.target.value)}
              />
            </div>
            
              <div className="insa-f58-row">
              <span className="insa-f58-label"> Report Prepared By:</span>
              <input 
                type="text" 
                className="insa-f58-input insa-f58-dotted-input flex-grow" 
                value={form58Data.preparedBy || ""}
                onChange={(e) => updateForm58Field('preparedBy', e.target.value)}
              />
             </div>
           
              <div className="insa-f58-row">
              <span className="insa-f58-label">Department:</span>
              <input 
                type="text" 
                className="insa-f58-input insa-f58-dotted-input flex-grow" 
                value={form58Data.department || ""}
                onChange={(e) => updateForm58Field('department', e.target.value)}
              />
             </div>
            <div className="insa-f58-row">
              <span className="insa-f58-label">Position:</span>
              <input 
                type="text" 
                className="insa-f58-input insa-f58-dotted-input flex-grow" 
                value={form58Data.position || ""}
                onChange={(e) => updateForm58Field('position', e.target.value)}
              />
            </div>
            <div className="insa-f58-grid-2">
           
              <div className="insa-f58-row">
              <span className="insa-f58-label">Date of Report:</span>
              <input 
                type="date" 
                className="insa-f58-input insa-f58-dotted-input flex-grow" 
                value={form58Data.preparedDate || ""}
                onChange={(e) => updateForm58Field('preparedDate', e.target.value)}
              />
            </div>
          </div>

          {/* Section 2: Communication Details */}
          <div className="insa-f58-section-title insa-f58-mt-8">2. Communication Details</div>
          
          <div className="insa-f58-row">
            <span className="insa-f58-label">Communication Type:</span>
            <input 
              type="text" 
              className="insa-f58-input insa-f58-dotted-input flex-grow" 
              value={form58Data.communicationType || ""}
              onChange={(e) => updateForm58Field('communicationType', e.target.value)}
            />
          </div>
          
          <div className="insa-f58-grid-2">
            <div className="insa-f58-row">
              <span className="insa-f58-label">Date of Communition:</span>
              <input 
                type="date" 
                className="insa-f58-input insa-f58-dotted-input flex-grow" 
                value={form58Data.communicationDate || ""}
                onChange={(e) => updateForm58Field('communicationDate', e.target.value)}
              />
            </div>
            <div className="insa-f58-row">
              <span className="insa-f58-label">Time of Communication:</span>
              <input 
                type="time" 
                className="insa-f58-input insa-f58-dotted-input flex-grow" 
                value={form58Data.communicationTime || ""}
                onChange={(e) => updateForm58Field('communicationTime', e.target.value)}
              />
            </div>
          </div>
          
          <div className="insa-f58-row">
            <span className="insa-f58-label">Subject of Communication:</span>
            <input 
              type="text" 
              className="insa-f58-input insa-f58-dotted-input flex-grow" 
              value={form58Data.subject || ""}
              onChange={(e) => updateForm58Field('subject', e.target.value)}
            />
              </div>
            <div className="insa-f58-row">
              <span className="insa-f58-label">Position:</span>
              <input 
                type="text" 
                className="insa-f58-input insa-f58-dotted-input flex-grow" 
                value={form58Data.position || ""}
                onChange={(e) => updateForm58Field('position', e.target.value)}
              />
            </div>
          
           
              <div className="insa-f58-row">
              <span className="insa-f58-label">Date of Report:</span>
              <input 
                type="date" 
                className="insa-f58-input insa-f58-dotted-input flex-grow" 
                value={form58Data.preparedDate || ""}
                onChange={(e) => updateForm58Field('preparedDate', e.target.value)}
              />
            </div>
          {/* Section 3: Participants */}
          <div className="insa-f58-section-title insa-f58-mt-8">3. Participants</div>
          
          <div className="insa-f58-row">
            <span className="insa-f58-label">Sender:</span>
            <input 
              type="text" 
              className="insa-f58-textarea insa-f58-dotted-input flex-grow h-12" 
              value={form58Data.sender || ""}
              onChange={(e) => updateForm58Field('sender', e.target.value)}
            />
          </div>
          
          <div className="insa-f58-row">
            <span className="insa-f58-label">Recipients:</span>
            <textarea 
              className="insa-f58-textarea flex-grow h-12"
              value={form58Data.recipients || ""}
              onChange={(e) => updateForm58Field('recipients', e.target.value)}
            ></textarea>
          </div>
          
          <div className="insa-f58-row">
            <span className="insa-f58-label">CC To:</span>
            <input 
              type="text" 
              className="insa-f58-textarea insa-f58-dotted-input flex-grow h-12" 
              value={form58Data.ccTo || ""}
              onChange={(e) => updateForm58Field('ccTo', e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Step 2 Content */}
      {currentStep === 2 && (
        <div className="insa-f58-step">
          {/* Section 4: Communication Contents */}
          <div className="insa-f58-section-title">4. Communication Contents</div>
          
          <table className="insa-f58-content-table">
            <thead>
              <tr>
                <th>Summary of Communication</th>
                <th>Key Points</th>
                <th>Decisions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <textarea 
                    className="insa-f58-inner-text"
                    value={form58Data.summary || ""}
                    onChange={(e) => updateForm58Field('summary', e.target.value)}
                  ></textarea>
                </td>
                <td>
                  <textarea 
                    className="insa-f58-inner-text"
                    value={form58Data.keyPoints || ""}
                    onChange={(e) => updateForm58Field('keyPoints', e.target.value)}
                  ></textarea>
                </td>
                <td>
                  <textarea 
                    className="insa-f58-inner-text"
                    value={form58Data.decisions || ""}
                    onChange={(e) => updateForm58Field('decisions', e.target.value)}
                  ></textarea>
                </td>
              </tr>
            </tbody>
          </table>

          {/* Section 5: Attachments - UPDATED FOR FILE UPLOAD */}
          <div className="insa-f58-section-title insa-f58-mt-6">5. Attachments</div>
          
          <div className="insa-f58-file-upload-container">
            <div className="insa-f58-label insa-f58-mb-2">Attachments Included:</div>
            <div className="insa-f58-upload-box">
              <input 
                type="file" 
                id={`attachments-${rIdx}`}
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                className="insa-f58-hidden-input"
                onChange={handleFileUpload}
                multiple
              />
              <label htmlFor={`attachments-${rIdx}`} className="insa-f58-upload-label">
                <span className="insa-f58-upload-icon">📁</span>
                <span className="insa-f58-upload-text">Click to upload attachments</span>
                <span className="insa-f58-upload-hint">(PDF, Word, Excel, Images)</span>
              </label>
            </div>
            <p className="insa-f58-upload-note">
              List any documents or attachments that were included with the communication
            </p>
          </div>

          {/* List of uploaded files */}
          {attachments.length > 0 && (
            <div className="insa-f58-attachments-list">
              <div className="insa-f58-label insa-f58-mb-2">Uploaded Files:</div>
              {attachments.map((file, index) => (
                <div key={index} className="insa-f58-attachment-item">
                  <div className="insa-f58-attachment-info">
                    <span className="insa-f58-attachment-name">{file.name}</span>
                    <span className="insa-f58-attachment-size">
                      {file.size > 1024 * 1024 
                        ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
                        : `${Math.round(file.size / 1024)} KB`}
                    </span>
                  </div>
                  <button 
                    type="button" 
                    className="insa-f58-remove-btn"
                    onClick={() => removeAttachment(index)}
                    title="Remove file"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Attachment Description */}
          <div className="insa-f58-row insa-f58-mt-4">
            <span className="insa-f58-label">Description of attachment:</span>
            <input 
              type="text" 
              className="insa-f58-input insa-f58-dotted-input flex-grow" 
              value={form58Data.attachmentDescription || ""}
              onChange={(e) => updateForm58Field('attachmentDescription', e.target.value)}
              placeholder="Provide a brief description of each attachment"
            />
          </div>

          {/* Section 6: Follow Up */}
          <div className="insa-f58-section-title insa-f58-mt-6">6. Follow Up</div>
          
          <div className="insa-f58-row insa-f58-mb-2">
            <span className="insa-f58-label">Follow-Up Required:</span>
            <label className="insa-f58-radio-label">
              <input 
                type="radio" 
                name={`followUpRequired-${rIdx}`}
                checked={form58Data.followUpRequired === 'yes'}
                onChange={() => updateForm58Field('followUpRequired', 'yes')}
              />
              <span>Yes</span>
            </label>
            <label className="insa-f58-radio-label">
              <input 
                type="radio" 
                name={`followUpRequired-${rIdx}`}
                checked={form58Data.followUpRequired === 'no'}
                onChange={() => updateForm58Field('followUpRequired', 'no')}
              />
              <span>No</span>
            </label>
          </div>
          
          <div className="insa-f58-label">Next Steps / Actions:</div>
          <textarea 
            className="insa-f58-textarea insa-f58-h-24 w-full insa-f58-mt-2"
            value={form58Data.nextSteps || ""}
            onChange={(e) => updateForm58Field('nextSteps', e.target.value)}
          ></textarea>
        </div>
      )}

      {/* Navigation */}
      <div className="insa-f58-pagination-footer">
        {currentStep === 1 ? (
          <button 
            type="button" 
            className="insa-f58-nav-button insa-f58-next" 
            onClick={nextStep}
          >
            NEXT PAGE
          </button>
        ) : (
          <div className="insa-f58-nav-container">
            <button 
              type="button" 
              className="insa-f58-nav-button insa-f58-prev" 
              onClick={prevStep}
            >
              PREVIOUS
            </button>
            
          </div>
        )}
      </div>

     
    </div>
  );
}
/* Form59 */
if (row.type === 'f59-summons-layout') {
  return (
    <div key={rIdx} className="f59-main-wrapper">
      {/* 1. Date Line (Right Aligned) */}
      <div className="f59-top-date-row">
        <span>{row.dateLabel}</span>
        <div className="f59-input-wrapper" style={{ width: '160px' }}>
          <input type="text" name="date" onChange={handleChange} value={formData.date || ""} />
        </div>
      </div>

      {/* 2. Recipient Line */}
      <div className="f59-recipient-row">
        <span>{row.recipientLabel}</span>
        <div className="f59-input-wrapper" style={{ width: '300px' }}>
          <input type="text" name="recipient" onChange={handleChange} value={formData.recipient || ""} />
        </div>
      </div>

      <h2 className="f59-header-title">{row.title}</h2>

      {/* 3. Paragraph with 3 Inline Lines */}
      <div className="f59-paragraph-body">
        {row.bodyParts[0]}
        <div className="f59-input-wrapper f59-inline-gap" style={{ width: '220px' }}>
          <input type="text" name="dept" onChange={handleChange} />
        </div>
        {row.bodyParts[1]}
        <div className="f59-input-wrapper f59-inline-gap" style={{ width: '100px' }}>
          <input type="text" name="year" onChange={handleChange} />
        </div>
        {row.bodyParts[2]}
        <div className="f59-input-wrapper f59-inline-gap" style={{ width: '80px' }}>
          <input type="text" name="pages" onChange={handleChange} />
        </div>
        {row.bodyParts[3]}
      </div>

      {/* 4. Signature Footer */}
      <div className="f59-signature-footer">
        <div className="f59-sig-block">
          <div className="f59-sig-text">የዲሲፕሊን ኮሚቴ ሰብሳቢ</div>
          <div className="f59-sig-text" style={{ marginTop: '40px' }}>ሰብሳቢ</div>
          <div className="f59-input-wrapper f59-full-sig">
            <input type="text" name="chair_signature" onChange={handleChange} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* form60 form renderer code  */
/* --- Header Fields (Name, Job, etc.) --- */
if (row.type === 'f60-header-fields') {
  return (
    <div key={rIdx} className="f60-section">
      {row.fields.map((f) => (
        <div key={f.key} className="f60-field-row">
          <label className="f60-label">{f.am}:</label>
          <div className="f60-input-wrapper">
            <input 
              type="text" 
              name={f.key} 
              value={formData[f.key] || ""} 
              onChange={handleChange} 
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/* --- Section Titles (Cause of Complaint & Solution) --- */
if (row.type === 'f60-section-title') {
  return (
    <div key={rIdx} className="f60-section-header">
      <div className="f60-title-text">{row.label}</div>
    </div>
  );
}

/* --- Lined Body Areas --- */
if (row.type === 'f60-lined-area') {
  return (
    <div key={rIdx} className="f60-lines-container">
      {Array.from({ length: row.lineCount }).map((_, i) => (
        <div key={i} className="f60-body-line">
          <input 
            type="text" 
            name={`${row.prefix}_${i}`} 
            value={formData[`${row.prefix}_${i}`] || ""} 
            onChange={handleChange} 
          />
        </div>
      ))}
    </div>
  );
}

/* --- Footer Signature Block --- */
if (row.type === 'f60-footer-sig') {
  return (
    <div key={rIdx} className="f60-footer-container">
      <div className="f60-sig-align-right">
        {row.fields.map((f) => (
          <div key={f.key} className="f60-sig-row">
            <label className="f60-sig-label">{f.am}</label>
            <div className="f60-sig-line">
              <input 
                type="text" 
                name={f.key} 
                value={formData[f.key] || ""} 
                onChange={handleChange} 
              />
            </div>
          </div>
        ))}
      </div>
      <div className="f60-footer-note">{row.note}</div>
    </div>
  );
}

/* Form61 form renderer code */
/* --- Form 61: Complaint Hearing Summons Renderer --- */
if (row.type === 'f61-summons-layout') {
  return (
    <div key={rIdx} className="f61-main-canvas">
      {/* Date and Recipient Header */}
      <div className="f61-header-group">
        <div className="f61-top-date">
          <span>{row.dateLabel}</span>
          <div className="f61-solid-border-box" style={{ width: '150px' }}>
            <input type="text" name="date" onChange={handleChange} />
          </div>
        </div>
        <div className="f61-recipient-line">
          <span>{row.recipientLabel}</span>
          <div className="f61-solid-border-box" style={{ width: '280px' }}>
            <input type="text" name="recipient" onChange={handleChange} />
          </div>
        </div>
      </div>

      <h2 className="f61-title-underline-text">{row.title}</h2>

      {/* Main Paragraph with Inline Solid Lines */}
      <div className="f61-body-content">
        {row.bodyParts[0]}
        <div className="f61-solid-border-box f61-inline" style={{ width: '200px' }}><input type="text" name="name" onChange={handleChange} /></div>
        {row.bodyParts[1]}
        <div className="f61-solid-border-box f61-inline" style={{ width: '120px' }}><input type="text" name="filed_date" onChange={handleChange} /></div>
        {row.bodyParts[2]}
        <div className="f61-solid-border-box f61-inline" style={{ width: '60px' }}><input type="text" name="pages" onChange={handleChange} /></div>
        {row.bodyParts[3]}
        <div className="f61-solid-border-box f61-inline" style={{ width: '130px' }}><input type="text" name="appt_date" onChange={handleChange} /></div>
        {row.bodyParts[4]}
        <div className="f61-solid-border-box f61-inline" style={{ width: '140px' }}><input type="text" name="building" onChange={handleChange} /></div>
        {row.bodyParts[5]}
        <div className="f61-solid-border-box f61-inline" style={{ width: '70px' }}><input type="text" name="floor" onChange={handleChange} /></div>
        {row.bodyParts[6]}
      </div>

<div className="f61-footer-sig-wrapper">
  <div className="f61-sig-column">
    <div className="f61-sig-title">የቅሬታ ሰሚ ኮሚቴ ሰብሳቢ</div>
    
    <div className="f61-label-and-line-row">
      {/* Label sits to the left of the line */}
      <span className="f61-side-label">እስከ:</span>
      
      {/* The solid line starts here and fills the remaining space */}
      <div className="f61-extending-line">
        <input 
          type="text" 
          name="signature_name" 
          className="f61-clean-input" 
          onChange={handleChange} 
        />
      </div>
    </div>
  </div>
</div>
    </div>
  );
}

/* Form62 renderer code */
/* --- Form 62: Top Header --- */
if (row.type === 'f62-header-simple') {
  return (
    <div key={rIdx} className="f62-container">
      <div className="f62-to-row">
        <span>{row.toLabel}................................................</span>
      </div>
      <div className="f62-from-row">
        <span className="f62-bold-underlined">{row.fromLabel}</span>
      </div>
    </div>
  );
}

/* --- Form 62: Subject --- */
if (row.type === 'f62-subject-line') {
  return (
    <div key={rIdx} className="f62-subject-box">
      <span>ጉዳዩ፡- </span>
      <span className="f62-subject-underline">{row.label.split('ጉዳዩ፡- ')[1]}</span>
    </div>
  );
}

/* --- Form 62: Single Continuous Paragraph --- */
if (row.type === 'f62-paragraph-block') {
  return (
    <div key={rIdx} className="f62-main-text">
      {row.textStart}
      <div className="f62-inline-line" style={{ width: '150px' }}>
        <input type="text" name="submission_date" onChange={handleChange} />
      </div>
      {row.textEnd}
    </div>
  );
}

/* --- Form 62: Appointment Line --- */
if (row.type === 'f62-appointment-row') {
  return (
    <div key={rIdx} className="f62-appt-line">
      <span>{row.prefix}</span>
      <div className="f62-inline-line" style={{ width: '160px' }}>
        <input type="text" name="appt_day" onChange={handleChange} />
      </div>
      <span>{row.daySuffix}</span>
      <div className="f62-inline-line" style={{ width: '120px' }}>
        <input type="text" name="appt_time" onChange={handleChange} />
      </div>
      <span>{row.timeSuffix}</span>
      <div className="f62-inline-line" style={{ width: '180px' }}>
        <input type="text" name="appt_place" onChange={handleChange} />
      </div>
      <span>{row.placeSuffix}</span>
    </div>
  );
}

/* --- Form 62: Right-Aligned Signature --- */
if (row.type === 'f62-footer-signature') {
  return (
    <div key={rIdx} className="f62-footer-sig">
      <div className="f62-closing">{row.closing}</div>
      <div className="f62-sig-area">
        <div className="f62-sig-row">
          <span>{row.salutation}</span>
          <div className="f62-sig-underline-next">
            <input type="text" name="chair_name" onChange={handleChange} />
          </div>
        </div>
        <div className="f62-title-label">{row.title}</div>
      </div>
    </div>
  );
}

/* Form63 renderer code */
/* --- Form 63: Header (Date & Recipient) --- */
if (row.type === 'f63-header-group') {
  return (
    <div key={rIdx} className="f63-header-area">
      <div className="f63-date-line">
        <span>{row.dateLabel}</span>
        <div className="f63-fill-line" style={{ width: '160px' }}>
          <input type="text" name="header_date" onChange={handleChange} />
        </div>
      </div>
      <div className="f63-recipient-line">
        <span>{row.toLabel}</span>
        <div className="f63-fill-line" style={{ width: '300px' }}>
          <input type="text" name="recipient_name" onChange={handleChange} />
        </div>
      </div>
    </div>
  );
}

/* --- Form 63: Title --- */
if (row.type === 'f63-main-title') {
  return (
    <div key={rIdx} className="f63-title-box">
      <h2 className="f63-title-underlined">{row.label}</h2>
    </div>
  );
}

/* --- Form 63: Body Paragraph --- */
if (row.type === 'f63-witness-body') {
  return (
    <div key={rIdx} className="f63-paragraph">
      {row.parts[0]}
      <div className="f63-fill-line f63-inline" style={{ width: '180px' }}><input type="text" name="complainant" onChange={handleChange} /></div>
      {row.parts[1]}
      <div className="f63-fill-line f63-inline" style={{ width: '120px' }}><input type="text" name="comp_date" onChange={handleChange} /></div>
      {row.parts[2]}
      <div className="f63-fill-line f63-inline" style={{ width: '200px' }}><input type="text" name="comp_subject" onChange={handleChange} /></div>
      {row.parts[3]} {row.parts[4]}
      <div className="f63-fill-line f63-inline" style={{ width: '120px' }}><input type="text" name="year" onChange={handleChange} /></div>
      {row.parts[5]}
      <div className="f63-fill-line f63-inline" style={{ width: '140px' }}><input type="text" name="building" onChange={handleChange} /></div>
      {row.parts[6]}
      <div className="f63-fill-line f63-inline" style={{ width: '70px' }}><input type="text" name="floor" onChange={handleChange} /></div>
      {row.parts[7]}
      <div className="f63-fill-line f63-inline" style={{ width: '90px' }}><input type="text" name="time" onChange={handleChange} /></div>
      {row.parts[8]}
    </div>
  );
}

/* --- Form 63: Fillable Signature Footer --- */
if (row.type === 'f63-signature-footer') {
  return (
    <div key={rIdx} className="f63-footer-container">
      <div className="f63-sig-column">
        <div className="f63-sig-label-top">{row.chairLabel}</div>
        <div className="f63-fillable-sig-row">
          {/* Fillable line for the signature/name */}
          <div className="f63-footer-solid-line">
            <input 
              type="text" 
              name="chair_signature_input" 
              className="f63-sig-input" 
              onChange={handleChange} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* Form64 renderer code */
/* --- Form 64: Title --- */
if (row.type === 'f64-main-title') {
  return (
    <div key={rIdx} className="f64-title-wrapper">
      <h2 className="f64-centered-underline">{row.label}</h2>
    </div>
  );
}

/* --- Form 64: Committee List --- */
if (row.type === 'f64-committee-members') {
  return (
    <div key={rIdx} className="f64-committee-section">
      <div className="f64-bold-label">{row.title}</div>
      {[...Array(row.count)].map((_, i) => (
        <div key={i} className="f64-numbered-row">
          <span>{i + 1}.</span>
          <div className="f64-full-blank-line">
            <input type="text" name={`member_${i + 1}`} onChange={handleChange} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* --- Form 64: Witness Info --- */
if (row.type === 'f64-witness-info') {
  return (
    <div key={rIdx} className="f64-witness-section">
      <div className="f64-bold-label">{row.title}</div>
      {row.fields.map((field, i) => (
        <div key={i} className="f64-witness-detail-row">
          <span className="f64-detail-label">{field.label}</span>
          <div className="f64-full-blank-line">
            <input type="text" name={field.key} onChange={handleChange} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* --- Form 64: Testimony --- */
if (row.type === 'f64-testimony-area') {
  return (
    <div key={rIdx} className="f64-testimony-lines">
      {[...Array(row.lineCount)].map((_, i) => (
        <div key={i} className="f64-dotted-writing-line">
          <input type="text" name={`testimony_line_${i}`} onChange={handleChange} />
        </div>
      ))}
    </div>
  );
}

/* --- Form 64: Witness Signature --- */
if (row.type === 'f64-witness-sig-row') {
  return (
    <div key={rIdx} className="f64-witness-sig-container">
      <span>{row.label}</span>
      <div className="f64-sig-line-short">
        <input type="text" name="witness_signature" onChange={handleChange} />
      </div>
    </div>
  );
}

/* --- Form 64: Committee Group Signatures --- */
if (row.type === 'f64-committee-signatures') {
  return (
    <div key={rIdx} className="f64-committee-sig-footer">
      <span className="f64-sig-main-label">{row.label}</span>
      <div className="f64-sig-line-group">
        {[...Array(row.count)].map((_, i) => (
          <div key={i} className="f64-sig-line-segment">
            <input type="text" name={`committee_sig_${i + 1}`} onChange={handleChange} />
          </div>
        ))}
      </div>
    </div>
  );
}

            if (row.type === 'incoming-reg-table') {
              const tableData = formData[row.name] || Array.from({ length: 5 }, () => ({}));
              return (
                <div key={rIdx} className="insa-incoming-wrapper">
                  <table className="insa-incoming-table">
                    <thead>
                      <tr>
                        {row.headers.map((h, i) => (
                          <th key={i}>
                            <div className="insa-th-am">{h.am}</div>
                            <div className="insa-th-en">{h.en}</div>
                          </th>
                        ))}
                        <th className="insa-no-print" style={{width: '30px'}}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableData.map((rowData, idx) => (
                        <tr key={idx}>
                          <td><input type="text" value={rowData.regNo || ""} onChange={(e) => updateLogRow(row.name, idx, 'regNo', e.target.value)} /></td>
                          <td><input type="text" value={rowData.dateReg || ""} onChange={(e) => updateLogRow(row.name, idx, 'dateReg', e.target.value)} /></td>
                          <td><textarea value={rowData.subject || ""} onChange={(e) => updateLogRow(row.name, idx, 'subject', e.target.value)} rows="2" /></td>
                          <td><input type="text" value={rowData.encl || ""} onChange={(e) => updateLogRow(row.name, idx, 'encl', e.target.value)} /></td>
                          <td><input type="text" value={rowData.sentTo || ""} onChange={(e) => updateLogRow(row.name, idx, 'sentTo', e.target.value)} /></td>
                          <td><input type="text" value={rowData.fileNo || ""} onChange={(e) => updateLogRow(row.name, idx, 'fileNo', e.target.value)} /></td>
                          <td><input type="text" value={rowData.regBy || ""} onChange={(e) => updateLogRow(row.name, idx, 'regBy', e.target.value)} /></td>
                          <td><input type="text" value={rowData.impl || ""} onChange={(e) => updateLogRow(row.name, idx, 'impl', e.target.value)} /></td>
                          <td><input type="text" value={rowData.sign || ""} onChange={(e) => updateLogRow(row.name, idx, 'sign', e.target.value)} /></td>
                          <td className="insa-delete-btn insa-no-print" onClick={() => removeLogRow(row.name, idx)}>✕</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="insa-table-controls">
                    <button type="button" className="insa-mini-btn" onClick={() => addLogRow(row.name)}>+</button>
                    <span className="insa-control-label">Add Row</span>
                  </div>
                </div>
              );
            }

            if (row.type === 'grid-row' || row.type === 'footer-row') {
              return (
                <div key={rIdx} className={`insa-table-row ${row.type}`}>
                  {row.cells.map((cell, cIdx) => (
                    <div key={cIdx} className="insa-table-cell">
                      <label className="insa-cell-label">{cell.type === 'label-only' ? (formData.activeGridLabel || cell.label) : cell.label}</label>
                      {cell.type !== 'label-only' && (cell.type === 'textarea' ? <textarea name={cell.name} value={formData[cell.name] || ""} onChange={handleChange} rows="3" /> : <input type={cell.type} name={cell.name} value={formData[cell.name] || ""} onChange={handleChange} />)}
                    </div>
                  ))}
                </div>
              );
            }

            return (
              <div key={rIdx} className="insa-table-row insa-standard-row">
                <div className="insa-side-label">{row.label}</div>
                <div className="insa-input-content">
                  {row.type === 'textarea' ? <textarea name={row.name} value={formData[row.name] || ""} onChange={handleChange} rows="2" /> : <input type={row.type} name={row.name} value={formData[row.name] || ""} onChange={handleChange} />}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default FormRenderer;