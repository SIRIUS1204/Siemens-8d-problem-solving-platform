import React, { useRef, useState, useEffect } from 'react';
import { IxModal, IxModalHeader, IxModalContent, IxModalFooter, IxButton, IxInput, IxTextarea, IxCheckbox } from '@siemens/ix-react';
import axios from 'axios';

const PREDEFINED_TEAMS = [
    "Backend Developer",
    "DevOps Engineer",
    "Database Administrator (DBA)",
    "QA Engineer",
    "System Architect",
    "Process / Quality Engineer"
];

const NewProblemModal = ({ show, onClose, onSuccess }) => {
    const modalRef = useRef(null);
    const [formData, setFormData] = useState({
        title: '',
        team: '',
        // 5W2H fields
        who: '',
        what: '',
        where: '',
        when: '',
        why: '',
        how: '',
        howMany: ''
    });

    const [selectedTeams, setSelectedTeams] = useState([]);

    // Show modal when mounted
    useEffect(() => {
        if (modalRef.current) {
            const modalEl = modalRef.current;
            // Always open when mounted
            const timer = setTimeout(() => {
                if (typeof modalEl.showModal === 'function') {
                    modalEl.showModal();
                } else if (typeof modalEl.show === 'function') {
                    modalEl.show();
                }
            }, 100); // Increased timeout slightly to be safe
            return () => clearTimeout(timer);
        }
    }, []); // Run once on mount

    // Sync selectedTeams state with formData.team string logic if needed,
    // but primarily we drive formData.team from selectedTeams on submit or change.
    const handleTeamToggle = (teamName, isChecked) => {
        setSelectedTeams(prev => {
            let newSelection;
            if (isChecked) {
                newSelection = [...prev, teamName];
            } else {
                newSelection = prev.filter(t => t !== teamName);
            }
            // Update formData immediately to keep generic handler logic if used elsewhere, 
            // though we mostly rely on submitting specific payload.
            setFormData(f => ({ ...f, team: newSelection.join(', ') }));
            return newSelection;
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (!formData.title.trim() || selectedTeams.length === 0) {
            alert('Please enter a Problem Title and select at least one Responsible Team.');
            return;
        }

        try {
            // Store 5W2H as structured JSON
            const descriptionData = {
                validation: '5w2h_v1',
                who: formData.who,
                what: formData.what,
                where: formData.where,
                when: formData.when,
                why: formData.why,
                how: formData.how,
                howMany: formData.howMany
            };

            const payload = {
                title: formData.title,
                team: selectedTeams.join(', '), // Send comma-separated string
                description: JSON.stringify(descriptionData)
            };

            await axios.post('/api/problems.php', payload);

            // Reset form
            setFormData({
                title: '', team: '',
                who: '', what: '', where: '', when: '', why: '', how: '', howMany: ''
            });
            setSelectedTeams([]);

            // Close modal properly
            // The useEffect will handle closing the modal when `show` becomes false
            onSuccess();
        } catch (error) {
            console.error("Error creating problem:", error);
            alert("Failed to create problem");
        }
    };

    // Cleanup: handleClose sets parent state to false.
    const handleClose = async () => {
        // Just notify parent to change state. Effect will close it via ref.
        // Or if we close it here, we should ensure state sync.
        onClose();
    };

    // if (!show) return null; // REMOVED to keep instance alive and ref stable

    return (
        <IxModal ref={modalRef} onClose={onClose} style={{ maxWidth: '800px' }}>
            <IxModalHeader>
                Define New Problem (D1 & D2)
            </IxModalHeader>
            <IxModalContent>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem' }}>
                    <form onSubmit={(e) => e.preventDefault()}>
                        <div>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.25rem' }}>Problem Title</label>
                            <IxInput
                                style={{ border: '1px solid var(--theme-input-border)', borderRadius: '4px' }}
                                name="title"
                                value={formData.title}
                                onInput={handleChange}
                            />
                        </div>
                        <div style={{ height: '0.5rem' }}></div>

                        {/* Custom Multi-Select for Teams */}
                        <div className="form-group">
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--theme-color-text-primary)' }}>
                                Responsible Team (D1)
                            </label>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr',
                                gap: '0.5rem',
                                padding: '1rem',
                                border: '1px solid var(--theme-input-border-color)',
                                borderRadius: '4px',
                                maxHeight: '300px',
                                overflowY: 'auto'
                            }}>
                                {PREDEFINED_TEAMS.map(team => {
                                    const isSelected = selectedTeams.includes(team);
                                    return (
                                        <IxButton
                                            key={team}
                                            variant={isSelected ? "primary" : "secondary"}
                                            outline={!isSelected}
                                            onClick={() => handleTeamToggle(team, !isSelected)}
                                            style={{ width: '100%', justifyContent: 'flex-start' }}
                                            icon={isSelected ? 'success' : ''}
                                        >
                                            {team}
                                        </IxButton>
                                    );
                                })}
                            </div>
                        </div>

                        <div style={{ padding: '1rem', background: 'var(--theme-color-component-2)', borderRadius: '8px', marginTop: '1rem' }}>
                            <h4 style={{ marginTop: 0, marginBottom: '1rem' }}>D2 – Problem Description</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.25rem' }}>Who</label>
                                    <IxInput style={{ border: '1px solid var(--theme-input-border)', borderRadius: '4px' }} name="who" value={formData.who} onInput={handleChange} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.25rem' }}>What</label>
                                    <IxInput style={{ border: '1px solid var(--theme-input-border)', borderRadius: '4px' }} name="what" value={formData.what} onInput={handleChange} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.25rem' }}>Where</label>
                                    <IxInput style={{ border: '1px solid var(--theme-input-border)', borderRadius: '4px' }} name="where" value={formData.where} onInput={handleChange} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.25rem' }}>When</label>
                                    <IxInput style={{ border: '1px solid var(--theme-input-border)', borderRadius: '4px' }} name="when" value={formData.when} onInput={handleChange} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.25rem' }}>Why</label>
                                    <IxInput style={{ border: '1px solid var(--theme-input-border)', borderRadius: '4px' }} name="why" value={formData.why} onInput={handleChange} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.25rem' }}>How</label>
                                    <IxInput style={{ border: '1px solid var(--theme-input-border)', borderRadius: '4px' }} name="how" value={formData.how} onInput={handleChange} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.25rem' }}>How Many</label>
                                    <IxInput style={{ border: '1px solid var(--theme-input-border)', borderRadius: '4px' }} name="howMany" value={formData.howMany} onInput={handleChange} />
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </IxModalContent>
            <IxModalFooter>
                <IxButton outline variant="secondary" onClick={handleClose}>
                    Cancel
                </IxButton>
                <IxButton variant="primary" onClick={handleSubmit}>
                    Save Problem
                </IxButton>
            </IxModalFooter>
        </IxModal>
    );
};

export default NewProblemModal;
