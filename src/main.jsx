import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles/index.css'
import { IxApplication } from '@siemens/ix-react'

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <IxApplication>
            <App />
        </IxApplication>
    </React.StrictMode>,
)
