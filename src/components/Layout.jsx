import React from 'react';
import { IxApplicationHeader, IxContent, IxIconButton, IxAvatar } from '@siemens/ix-react';

const Layout = ({ children, theme, toggleTheme }) => {
    return (
        <>
            <IxApplicationHeader name="8D Problem Solving Platform">
                <div slot="logo" style={{ fontWeight: 'bold', fontSize: '1.2rem', color: '#009999' }}>
                    Siemens 8D
                </div>
                <div style={{ marginRight: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <IxIconButton
                        icon={theme === 'light' ? 'moon' : 'sun'}
                        onClick={toggleTheme}
                        className="theme-toggle-btn"
                        ghost // Keep ghost to avoid internal default backgrounds interfering too much
                    />

                </div>
            </IxApplicationHeader>
            <IxContent>
                <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
                    {children}
                </div>
            </IxContent>
        </>
    );
};

export default Layout;
