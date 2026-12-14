import { createRoot } from 'react-dom/client'
import 'emreditor/styles.css'
import { App } from './App'
import './styles.css'

const container = document.getElementById('root')
if (!container) throw new Error('Missing workbench root')

createRoot(container).render(<App />)
