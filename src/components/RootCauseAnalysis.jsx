import React, { useState, useEffect, useRef } from 'react';
import { IxButton, IxIcon, IxInput, IxModal, IxModalHeader, IxModalContent, IxModalFooter, IxIconButton } from '@siemens/ix-react';
import axios from 'axios';

const TreeNode = React.memo(({ node, onAddChild, onUpdateNode, teamsString, onUpdateProblemStatus }) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const [actionData, setActionData] = useState({
        action: node.action || '',
        responsible: node.responsible || '',
        target_date: node.target_date || '',
        verification: node.verification || '',
        status: node.status || 'Open',
        priority: node.priority || 'Medium',
        notes: node.notes || ''
    });

    const [saveStatus, setSaveStatus] = useState('idle');

    const teams = React.useMemo(() => {
        if (!teamsString) return [];
        return teamsString.split(',').map(t => t.trim()).filter(Boolean);
    }, [teamsString]);

    // Update local state if prop changes
    useEffect(() => {
        setActionData({
            action: node.action || '',
            responsible: node.responsible || '',
            target_date: node.target_date || '',
            verification: node.verification || '',
            status: node.status || 'Open',
            priority: node.priority || 'Medium',
            notes: node.notes || ''
        });
    }, [node.action, node.responsible, node.target_date, node.verification, node.status, node.priority, node.notes]);

    const handleActionSave = async () => {
        // Validation for 'Closed' status
        if (actionData.status === 'Closed') {
            const missingFields = [];
            if (!actionData.action?.trim()) missingFields.push('Corrective Action');
            if (!actionData.verification?.trim()) missingFields.push('Verification');
            if (!actionData.responsible?.trim()) missingFields.push('Responsible');
            if (!actionData.target_date?.trim()) missingFields.push('Target Date');

            if (missingFields.length > 0) {
                alert(`Cannot set status to Closed! Missing required fields:\n- ${missingFields.join('\n- ')}`);
                return; // Block save
            }
        }

        setSaveStatus('saving');
        try {
            await onUpdateNode(node.id, { ...actionData, is_root_cause: true });

            // If status is provided, update the main problem status as well
            if (actionData.status && onUpdateProblemStatus) {
                await onUpdateProblemStatus(actionData.status);
            }
            setSaveStatus('success');
            setTimeout(() => setSaveStatus('idle'), 3000);
        } catch (error) {
            console.error("Save failed", error);
            setSaveStatus('idle'); // Or 'error'
        }
    };

    const toggleRootCause = () => {
        onUpdateNode(node.id, { is_root_cause: !node.is_root_cause, ...actionData });
    };

    return (
        <div className="tree-node" id={`node-${node.id}`} style={{ scrollMarginTop: '100px' }}>
            <div className="tree-node-content" style={{
                borderLeft: node.is_root_cause ? '4px solid var(--theme-root-cause-border)' : '4px solid transparent',
                backgroundColor: node.is_root_cause ? 'var(--theme-root-cause-bg)' : 'var(--theme-color-component-2)'
            }}>
                <div className="tree-node-header">
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <IxIconButton
                            ghost
                            size="small"
                            icon={isExpanded ? 'minus' : 'plus'}
                            onClick={() => setIsExpanded(!isExpanded)}
                            style={{ marginRight: '0.5rem' }}
                        />
                        <span style={{ fontWeight: 'bold' }}>{node.reason}</span>
                    </div>

                    <div className="tree-node-actions">
                        <IxIconButton
                            ghost
                            size="small"
                            icon="plus"
                            variant="primary"
                            onClick={() => onAddChild(node.id)}
                            title="Add 'Why?'"
                        />
                        <IxIconButton
                            ghost
                            size="small"
                            icon={node.is_root_cause ? 'error' : 'warning'}
                            variant={node.is_root_cause ? 'alarm' : 'secondary'}
                            onClick={toggleRootCause}
                            title={node.is_root_cause ? 'Unmark Root Cause' : 'Mark as Root Cause'}
                        />
                    </div>
                </div>
            </div>

            {!!node.is_root_cause && (
                <div style={{
                    marginTop: '0.5rem',
                    padding: '1rem',
                    background: 'var(--theme-root-cause-action-bg)',
                    borderRadius: '4px',
                    marginLeft: '1rem'
                }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>

                        {/* Root Cause Read-only */}
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.25rem', color: 'var(--theme-text-secondary)' }}>Root Cause</label>
                            <div style={{ padding: '0.5rem', background: 'transparent', fontWeight: '500', color: 'var(--theme-text-main)' }}>
                                {node.reason}
                            </div>
                        </div>

                        {/* Corrective Action */}
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.25rem' }}>Corrective Action / Permanent Action (D5)</label>
                            <IxInput
                                style={{ border: '1px solid var(--theme-input-border)', borderRadius: '4px' }}
                                value={actionData.action}
                                onInput={(e) => setActionData({ ...actionData, action: e.target.value })}
                                placeholder="Describe the action plan"
                                disabled={actionData.status === 'Closed'}
                            />
                        </div>

                        {/* Responsible (Select) */}
                        <div>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.25rem' }}>Responsible</label>
                            <select
                                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--theme-input-border)', height: '40px' }}
                                value={actionData.responsible}
                                onChange={(e) => setActionData({ ...actionData, responsible: e.target.value })}
                                disabled={actionData.status === 'Closed'}
                            >
                                <option value="">Select Team</option>
                                {teams.map((t, i) => (
                                    <option key={i} value={t}>{t}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.25rem' }}>Target Date</label>
                            <input
                                type="date"
                                className="form-control"
                                style={{
                                    width: '100%',
                                    padding: '0.5rem',
                                    borderRadius: '4px',
                                    border: '1px solid var(--theme-input-border)',
                                    height: '40px' // Match IxInput roughly
                                }}
                                value={actionData.target_date}
                                onChange={(e) => setActionData({ ...actionData, target_date: e.target.value })}
                                disabled={actionData.status === 'Closed'}
                            />
                        </div>

                        {/* Verification & Status */}
                        <div>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.25rem' }}>Verification</label>
                            <input
                                type="text"
                                style={{
                                    width: '100%',
                                    padding: '0.5rem',
                                    borderRadius: '4px',
                                    border: '1px solid var(--theme-input-border)',
                                    height: '40px'
                                }}
                                value={actionData.verification}
                                onChange={(e) => setActionData({ ...actionData, verification: e.target.value })}
                                disabled={actionData.status === 'Closed'}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.25rem' }}>Status</label>
                            <select
                                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--theme-input-border)', height: '40px' }}
                                value={actionData.status}
                                onChange={(e) => setActionData({ ...actionData, status: e.target.value })}
                            >
                                <option value="Open">Open</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Closed">Closed</option>
                            </select>
                        </div>

                        {/* Priority */}
                        <div>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.25rem' }}>Priority</label>
                            <select
                                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--theme-input-border)', height: '40px' }}
                                value={actionData.priority}
                                onChange={(e) => setActionData({ ...actionData, priority: e.target.value })}
                                disabled={actionData.status === 'Closed'}
                            >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>
                        </div>

                        {/* Notes */}
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.25rem' }}>Notes</label>
                            <textarea
                                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--theme-input-border)', minHeight: '80px' }}
                                value={actionData.notes}
                                onChange={(e) => setActionData({ ...actionData, notes: e.target.value })}
                                disabled={actionData.status === 'Closed'}
                            />
                        </div>

                        <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginTop: '0.5rem', gap: '1rem' }}>
                            {saveStatus === 'success' && (
                                <span style={{ color: 'var(--theme-color-success)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <IxIcon name="success" size="16" />
                                    Saved Successfully!
                                </span>
                            )}
                            <IxButton
                                variant={saveStatus === 'success' ? 'success' : 'primary'}
                                onClick={handleActionSave}
                                loading={saveStatus === 'saving'}
                            >
                                {saveStatus === 'success' ? 'Saved' : 'Save Action Plan'}
                            </IxButton>
                        </div>
                    </div>
                </div>
            )}

            {isExpanded && node.children?.length > 0 ? (
                <div className="tree-children">
                    {node.children.map(child => (
                        <TreeNode
                            key={child.id}
                            node={child}
                            onAddChild={onAddChild}
                            onUpdateNode={onUpdateNode}
                            teamsString={teamsString}
                            onUpdateProblemStatus={onUpdateProblemStatus}
                        />
                    ))}
                </div>
            ) : null}
        </div>
    );
});

const RootCauseAnalysis = ({ problem, onBack }) => {
    const [treeData, setTreeData] = useState([]);
    const [newReason, setNewReason] = useState('');
    const [addingToParentId, setAddingToParentId] = useState(null);
    const [lastAddedId, setLastAddedId] = useState(null);

    // Local status state to show updates immediately
    const [problemStatus, setProblemStatus] = useState(problem.status);

    useEffect(() => {
        setProblemStatus(problem.status);
    }, [problem.status]);

    const fetchTree = async () => {
        try {
            // Add cache-busting timestamp to prevent caching issues
            const response = await axios.get(`/api/root_causes.php?problem_id=${problem.id}&_t=${Date.now()}`);
            console.log("Tree data fetched:", response.data);
            setTreeData(response.data);
        } catch (error) {
            console.error("Error fetching tree:", error);
        }
    };

    useEffect(() => {
        fetchTree();
    }, [problem.id]);

    // Auto-scroll effect
    useEffect(() => {
        if (lastAddedId) {
            // Small timeout to allow render to complete
            setTimeout(() => {
                const element = document.getElementById(`node-${lastAddedId}`);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    // Highlight effect?
                    element.classList.add('highlight-flash');
                    setTimeout(() => element.classList.remove('highlight-flash'), 2000);
                }
            }, 300);
            setLastAddedId(null); // Reset
        }
    }, [treeData, lastAddedId]);

    const modalRef = React.useRef(null);

    // State to force re-render of modal to clear any internal web component state
    const [modalKey, setModalKey] = useState(0);

    const handleAddNode = (parentId) => {
        setNewReason('');
        setAddingToParentId(parentId === null ? 'ROOT' : parentId);
        setModalKey(prev => prev + 1); // Increment key to force fresh DOM element
    };

    // Toggle modal visibility based on state
    useEffect(() => {
        if (addingToParentId !== null && modalRef.current) {
            // Small timeout to ensure web component is upgraded and in DOM
            const timer = setTimeout(() => {
                const modal = modalRef.current;
                if (modal) {
                    if (typeof modal.showModal === 'function') modal.showModal();
                    else if (typeof modal.show === 'function') modal.show();
                }
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [addingToParentId, modalKey]); // Depend on modalKey

    // Handler for when modal is closed via UI (X button or backdrop)
    const handleModalClose = () => {
        if (addingToParentId !== null) {
            setAddingToParentId(null);
        }
    };



    const submitNewNode = async () => {
        if (!newReason) return;
        try {
            const response = await axios.post('/api/root_causes.php', {
                problem_id: problem.id,
                parent_id: addingToParentId === 'ROOT' ? null : addingToParentId,
                reason: newReason
            });

            if (response.data && response.data.id) {
                setLastAddedId(response.data.id);
            }

            setAddingToParentId(null);
            fetchTree();
        } catch (error) {
            console.error("Error adding node:", error);
        }
    };

    const handleUpdateNode = async (id, data) => {
        try {
            await axios.patch('/api/root_causes.php', {
                id,
                ...data
            });
            fetchTree();
        } catch (error) {
            console.error("Error updating node:", error);
        }
    };

    // Sync status logic
    const handleUpdateProblemStatus = async (newStatus) => {
        if (newStatus !== problemStatus) {
            setProblemStatus(newStatus);
            try {
                await axios.patch('/api/problems.php', {
                    id: problem.id,
                    status: newStatus
                });
                console.log("Problem status updated to:", newStatus);
            } catch (error) {
                console.error("Error updating problem status:", error);
                // Revert on error?
            }
        }
    };

    return (
        <div className="root-cause-analysis">
            <IxButton ghost icon="chevron-left" onClick={onBack} style={{ marginBottom: '1rem' }}>
                Back to Dashboard
            </IxButton>

            <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ margin: 0 }}>{problem.title}</h2>
                {(() => {
                    let parsed = null;
                    try {
                        parsed = JSON.parse(problem.description);
                    } catch (e) {
                        // Not JSON, check for legacy format
                        if (typeof problem.description === 'string' && problem.description.includes('[D2 Problem Description - 5W2H]')) {
                            const lines = problem.description.split('\n');
                            parsed = { validation: '5w2h_v1' };
                            lines.forEach(line => {
                                if (line.includes('Who (Kim):')) parsed.who = line.split('Who (Kim):')[1]?.trim();
                                if (line.includes('What (Ne):')) parsed.what = line.split('What (Ne):')[1]?.trim();
                                if (line.includes('Where (Nerede):')) parsed.where = line.split('Where (Nerede):')[1]?.trim();
                                if (line.includes('When (Ne Zaman):')) parsed.when = line.split('When (Ne Zaman):')[1]?.trim();
                                if (line.includes('Why (Neden):')) parsed.why = line.split('Why (Neden):')[1]?.trim();
                                if (line.includes('How (Nasıl):')) parsed.how = line.split('How (Nasıl):')[1]?.trim();
                                if (line.includes('How Many (Ne Kadar):')) parsed.howMany = line.split('How Many (Ne Kadar):')[1]?.trim();
                            });
                        }
                    }

                    if (parsed && parsed.validation === '5w2h_v1') {
                        // User requested to hide the 5W2H details
                        return null;
                    }
                    return <p className="text-secondary" style={{ marginTop: '0.5rem', whiteSpace: 'pre-wrap' }}>{problem.description}</p>;
                })()}
                <div style={{ marginTop: '0.5rem', display: 'flex', gap: '1rem' }}>
                    <span
                        className="badge"
                        style={{
                            backgroundColor: problemStatus === 'Closed' ? '#009999' :
                                problemStatus === 'Open' ? '#2d8a56' : '#ffbf00',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            padding: '0.25em 0.6em',
                            borderRadius: '10rem',
                            fontSize: '75%',
                            fontWeight: '700'
                        }}
                    >
                        {problem.team}
                    </span>
                    <span
                        className="badge"
                        style={{
                            backgroundColor: problemStatus === 'Closed' ? '#009999' :
                                problemStatus === 'Open' ? '#2d8a56' : '#ffbf00',
                            color: 'white',
                            padding: '0.25em 0.6em',
                            borderRadius: '10rem',
                            fontSize: '75%',
                            fontWeight: '700'
                        }}
                    >
                        {problemStatus}
                    </span>
                </div>
            </div>

            <div className="tree-container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3 style={{ margin: 0 }}>5-Why Analysis</h3>
                    {treeData.length > 0 && (
                        <IxButton variant="primary" outline onClick={() => handleAddNode(null)} icon="plus">
                            Add Another Root Cause
                        </IxButton>
                    )}
                </div>

                {treeData.length === 0 && (
                    <div style={{ padding: '4rem', textAlign: 'center' }}>
                        <p style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>No analysis has been started yet.</p>
                        <IxButton onClick={() => handleAddNode(null)} variant="primary" icon="plus">
                            Start Analysis
                        </IxButton>
                    </div>
                )}

                {treeData.map(node => (
                    <TreeNode
                        key={node.id}
                        node={node}
                        onAddChild={handleAddNode}
                        onUpdateNode={handleUpdateNode}
                        teamsString={problem.team} // Pass team string
                        onUpdateProblemStatus={handleUpdateProblemStatus}
                    />
                ))}

            </div>

            {/* IxModal for adding new node - Moved to top level for proper positioning */}
            {addingToParentId !== null && (
                <IxModal
                    key={modalKey} // CRITICAL: This forces React to destroy and recreate the web component
                    ref={modalRef}
                    onClose={() => setAddingToParentId(null)} // Handle close by updating state
                >
                    <IxModalHeader>
                        {addingToParentId === 'ROOT' ? 'Add Primary Cause' : 'Add Contributing Cause (Why?)'}
                    </IxModalHeader>
                    <IxModalContent>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingTop: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.25rem' }}>Reason</label>
                                <IxInput
                                    style={{ border: '1px solid var(--theme-input-border)', borderRadius: '4px' }}
                                    value={newReason}
                                    onInput={(e) => setNewReason(e.target.value)}
                                    placeholder="e.g. The sensor failed because..."
                                />
                            </div>
                        </div>
                    </IxModalContent>
                    <IxModalFooter>
                        <IxButton outline variant="secondary" onClick={() => setAddingToParentId(null)}>
                            Cancel
                        </IxButton>
                        <IxButton variant="primary" onClick={submitNewNode}>
                            Add
                        </IxButton>
                    </IxModalFooter>
                </IxModal>
            )}
        </div>
    );
};

export default RootCauseAnalysis;
