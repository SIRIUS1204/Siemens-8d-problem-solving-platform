import React, { useState, useEffect } from 'react';
import { IxButton, IxIcon, IxContentHeader, IxEmptyState } from '@siemens/ix-react';
import { AgGridReact } from 'ag-grid-react';
import axios from 'axios';
import NewProblemModal from './NewProblemModal';

// API URL (Proxy)
const API_URL = '/api/problems.php';

const Dashboard = ({ onProblemSelect, theme }) => {
    const [rowData, setRowData] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalKey, setModalKey] = useState(0); // Force fresh modal instance

    // Grid Column Definitions
    const [colDefs] = useState([
        { field: 'id', headerName: 'ID', width: 80 },
        { field: 'title', headerName: 'Problem Title', flex: 2, sortable: true, filter: true },
        { field: 'team', headerName: 'Responsible Team (D1)', flex: 1, sortable: true },
        {
            field: 'status', headerName: 'Status', width: 120, cellStyle: params => {
                const status = params.value;
                let color = 'var(--theme-text-secondary)';
                if (status === 'Open') color = 'var(--theme-color-success, #2d8a56)';
                else if (status === 'Closed') color = 'var(--theme-color-alarm, #d32f2f)';
                else if (status === 'In Progress') color = 'var(--theme-color-warning, #ffbf00)';
                return { color, fontWeight: 'bold' };
            }
        },
        { field: 'created_at', headerName: 'Date', width: 180 },
        {
            headerName: 'Actions',
            cellRenderer: (params) => (
                <IxButton ghost variant="primary" onClick={() => onProblemSelect(params.data)}>
                    Analyze
                </IxButton>
            ),
            width: 120
        }
    ]);

    const fetchProblems = async () => {
        try {
            const response = await axios.get(API_URL);
            // Backend bazen direkt array, bazen { data: [...] } dönebilir
            const data = Array.isArray(response.data)
                ? response.data
                : (response.data?.data ?? []);

            setRowData(data);
        } catch (error) {
            console.error("Error fetching problems:", error);
            setRowData([]); // hata olursa grid boş kalsın
        }
    };

    useEffect(() => {
        fetchProblems();
    }, []);

    const handleProblemCreated = () => {
        setIsModalOpen(false);
        fetchProblems(); // Refresh list
    };

    return (
        <div className="dashboard">
            <IxContentHeader
                headerTitle="Problem Dashboard"
                headerSubtitle="Overview of all 8D reports"
            >
                <IxButton icon="plus" variant="primary" onClick={() => {
                    setModalKey(Date.now());
                    setIsModalOpen(true);
                }}>
                    New Problem
                </IxButton>
            </IxContentHeader>

            <div style={{ padding: '0 1rem' }}>
                {rowData.length === 0 ? (
                    <div style={{ marginTop: '3rem', textAlign: 'center' }}>
                        <IxEmptyState
                            icon="document"
                            header="No Problems Found"
                            subHeader="Create a new problem to get started with the 8D analysis."
                            action="Create Problem"
                            onActionClick={() => {
                                setModalKey(Date.now());
                                setIsModalOpen(true);
                            }}
                        />
                    </div>
                ) : (
                    <div
                        className={theme === 'dark' ? 'ag-theme-quartz-dark' : 'ag-theme-quartz'}
                        style={{ height: 600, width: '100%', marginTop: '1rem' }}
                    >
                        <AgGridReact
                            rowData={rowData}
                            columnDefs={colDefs}
                            animateRows={true}
                            rowSelection='single'
                            onRowClicked={(event) => onProblemSelect(event.data)}
                            pagination={true}
                            paginationPageSize={10}
                        />
                    </div>
                )}
            </div>

            {isModalOpen && (
                <NewProblemModal
                    key={modalKey}
                    show={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={handleProblemCreated}
                />
            )}
        </div>
    );
};

export default Dashboard;
