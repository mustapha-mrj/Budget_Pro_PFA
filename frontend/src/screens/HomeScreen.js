import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Container, Row, Col, Card, Badge, ProgressBar, Button, Modal, Form, Table, Tabs, Tab } from 'react-bootstrap';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine, PieChart, Pie, Cell } from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';

const customStyles = `
  @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes float { 0% { transform: translateY(0px); } 50% { transform: translateY(-15px); } 100% { transform: translateY(0px); } }
  .animate-fade-up { animation: fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; opacity: 0; }
  .animate-float-1 { animation: float 7s ease-in-out infinite; }
  .animate-float-2 { animation: float 5s ease-in-out infinite reverse; }
  .hover-lift { transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s cubic-bezier(0.16, 1, 0.3, 1) !important; }
  .hover-lift:hover { transform: translateY(-5px); box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1) !important; }
  .btn-click-anim { transition: transform 0.1s ease !important; }
  .btn-click-anim:active { transform: scale(0.96) !important; }
  .row-hover-anim { transition: background-color 0.2s ease; }
  .dette-payee { text-decoration: line-through; opacity: 0.6; transition: all 0.3s ease; }
`;

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } } };

function HomeScreen() {
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [loginUsername, setLoginUsername] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [isRegistering, setIsRegistering] = useState(false);
    const [regUsername, setRegUsername] = useState('');
    const [regPassword, setRegPassword] = useState('');

    const [currentTime, setCurrentTime] = useState(new Date());
    const [isConfidential, setIsConfidential] = useState(false);
    const [currency, setCurrency] = useState('MAD');
    const [rates, setRates] = useState({ EUR: 0.093, USD: 0.10 });

    const [darkMode, setDarkMode] = useState(false);
    const [recherche, setRecherche] = useState('');
    const [transactions, setTransactions] = useState([]);
    const [dettes, setDettes] = useState([]);
    
    const [objectifNom, setObjectifNom] = useState('Voiture');
    const [objectifMontant, setObjectifMontant] = useState(30000);
    const [budgetMensuel, setBudgetMensuel] = useState(5000);

    const [showBudget, setShowBudget] = useState(false);
    const [tempBudget, setTempBudget] = useState(budgetMensuel);
    const [showObjectif, setShowObjectif] = useState(false);
    const [tempObjNom, setTempObjNom] = useState(objectifNom);
    const [tempObjMontant, setTempObjMontant] = useState(objectifMontant);
    
    const [showPrevisions, setShowPrevisions] = useState(false);
    const [showDepense, setShowDepense] = useState(false);
    const [showDette, setShowDette] = useState(false);

    const [montant, setMontant] = useState('');
    const [categorie, setCategorie] = useState('Alimentation');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState('');

    const [dettePersonne, setDettePersonne] = useState('');
    const [detteMontant, setDetteMontant] = useState('');
    const [detteType, setDetteType] = useState('je_dois');

    const [totalDepenses, setTotalDepenses] = useState(0);
    
    const resteAVivre = budgetMensuel - totalDepenses;
    const pourcentageConsomme = Math.round((totalDepenses / budgetMensuel) * 100) || 0;
    const economies = budgetMensuel; 
    const pourcentageObjectif = Math.round((economies / objectifMontant) * 100) || 0;
    const epargneEstimee = budgetMensuel - totalDepenses;
    const moisRestants = epargneEstimee > 0 ? Math.ceil(objectifMontant / epargneEstimee) : 0;

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const fetchRates = async () => {
            try {
                const res = await axios.get('https://api.exchangerate-api.com/v4/latest/MAD');
                setRates({ EUR: res.data.rates.EUR, USD: res.data.rates.USD });
            } catch (error) {}
        };
        fetchRates();
    }, []);

    const dateAujourdhui = new Date();
    const moisActuel = dateAujourdhui.toLocaleString('fr-FR', { month: 'long', year: 'numeric' });
    const formattedDate = currentTime.toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const formattedTime = currentTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const formatMoney = (amount) => {
        if (isConfidential) return { value: '***', symbol: '' };
        let converted = amount;
        let symbol = 'DH';
        if (currency === 'EUR') { converted = (amount * rates.EUR).toFixed(2); symbol = '€'; }
        else if (currency === 'USD') { converted = (amount * rates.USD).toFixed(2); symbol = '$'; }
        return { value: converted, symbol: symbol };
    };

    const CustomPieTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-white p-3 shadow-sm rounded border" style={{ minWidth: '150px', borderColor: '#e5e7eb' }}>
                    <h6 className="fw-bold mb-2" style={{ color: data.color }}>{data.name}</h6>
                    <div className="d-flex justify-content-between mb-1">
                        <span className="text-muted small">Part:</span><span className="fw-bold">{data.value} %</span>
                    </div>
                    <div className="d-flex justify-content-between">
                        <span className="text-muted small">Montant:</span><span className="fw-bold text-dark">{formatMoney(data.montant).value} {formatMoney(data.montant).symbol}</span>
                    </div>
                </div>
            );
        }
        return null;
    };

    const CustomPredictionTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const isPrediction = payload[0].payload.type === 'Prédiction';
            return (
                <div className="bg-dark text-white p-3 shadow rounded border-0" style={{ minWidth: '180px' }}>
                    <h6 className="fw-bold mb-2 text-primary">{label} {isPrediction ? '(Projection)' : ''}</h6>
                    <div className="d-flex justify-content-between">
                        <span className="small text-light">Épargne:</span>
                        <span className="fw-bold text-success">{formatMoney(payload[0].value).value} {formatMoney(payload[0].value).symbol}</span>
                    </div>
                </div>
            );
        }
        return null;
    };

    const moisNoms = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    const moisActuelIndex = dateAujourdhui.getMonth();
    
    const predictionChartData = [];
    predictionChartData.push({ name: moisNoms[(moisActuelIndex - 1 + 12) % 12], epargne: 0, type: 'Passé' });
    let cumulEpargne = epargneEstimee > 0 ? epargneEstimee : 0;
    predictionChartData.push({ name: moisNoms[moisActuelIndex], epargne: cumulEpargne, type: 'Actuel' });
    for(let i=1; i<=6; i++) {
        cumulEpargne += (epargneEstimee > 0 ? epargneEstimee : 0);
        predictionChartData.push({ name: moisNoms[(moisActuelIndex + i) % 12], epargne: cumulEpargne, type: 'Prédiction' });
    }

    const transactionsFiltrees = transactions.filter(t => {
        const cat = typeof t.categorie === 'object' ? t.categorie.name : t.categorie;
        const desc = t.description || t.name || '';
        return cat.toLowerCase().includes(recherche.toLowerCase()) || desc.toLowerCase().includes(recherche.toLowerCase());
    });

    let dynamicChartData = [];
    if (transactionsFiltrees.length > 0) {
        const sortedTrans = [...transactionsFiltrees].sort((a, b) => new Date(a.date) - new Date(b.date));
        let cumul = 0;
        sortedTrans.forEach(t => {
            cumul += parseFloat(t.montant || t.amount);
            const d = new Date(t.date);
            const jourMois = `${d.getDate()} ${d.toLocaleString('fr-FR', { month: 'short' })}`;
            if (dynamicChartData.length > 0 && dynamicChartData[dynamicChartData.length - 1].name === jourMois) {
                dynamicChartData[dynamicChartData.length - 1].depense = cumul;
            } else {
                dynamicChartData.push({ name: jourMois, depense: cumul });
            }
        });
    } else {
        dynamicChartData = [{ name: 'Aucune', depense: 0 }];
    }

    const catColors = { 'Alimentation': '#eab308', 'Transport': '#06b6d4', 'Sorties & Loisirs': '#f97316', 'Factures': '#8b5cf6' };
    const dynamicPieData = Object.keys(catColors).map(cat => {
        let sum = 0;
        transactionsFiltrees.forEach(t => {
            let tCat = typeof t.categorie === 'object' ? t.categorie.name : t.categorie;
            if (tCat === cat) sum += parseFloat(t.montant || t.amount);
        });
        let val = totalDepenses > 0 ? Math.round((sum / totalDepenses) * 100) : 0;
        return { name: cat, value: val, montant: sum, color: catColors[cat] };
    });

    const getAuthHeaders = () => { return { headers: { Authorization: `Bearer ${token}` } }; };

    const handleLogin = async (e) => {
        e.preventDefault();
        const loginToast = toast.loading('Connexion en cours...');
        try {
            const res = await axios.post('http://127.0.0.1:8000/api/token/', { username: loginUsername, password: loginPassword });
            const accessToken = res.data.access;
            localStorage.setItem('token', accessToken);
            setToken(accessToken);
            toast.success('Bienvenue dans votre espace sécurisé', { id: loginToast });
        } catch (error) { toast.error('Identifiants incorrects', { id: loginToast }); }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        const regToast = toast.loading('Création du compte...');
        try {
            await axios.post('http://127.0.0.1:8000/api/register/', { username: regUsername, password: regPassword }, { headers: { 'Content-Type': 'application/json' } });
            toast.success('Compte créé avec succès ! Connectez-vous.', { id: regToast });
            setRegUsername(''); setRegPassword(''); setIsRegistering(false); 
        } catch (error) { toast.error("Nom d'utilisateur existant ou erreur.", { id: regToast }); }
    };

    const handleLogout = () => { 
        localStorage.removeItem('token'); 
        setToken(null); 
        toast('Déconnecté avec succès', { icon: '👋' });
    };

    useEffect(() => {
        if (token) {
            const fetchData = async () => {
                try {
                    const transRes = await axios.get('http://127.0.0.1:8000/api/transactions/', getAuthHeaders());
                    setTransactions(transRes.data);
                    let total = 0;
                    transRes.data.forEach(t => total += parseFloat(t.montant || t.amount));
                    setTotalDepenses(total);

                    const budgetRes = await axios.get('http://127.0.0.1:8000/api/budget/', getAuthHeaders());
                    const data = budgetRes.data;
                    setBudgetMensuel(parseFloat(data.budget_mensuel));
                    setObjectifNom(data.objectif_nom);
                    setObjectifMontant(parseFloat(data.objectif_montant));
                    setTempBudget(parseFloat(data.budget_mensuel));
                    setTempObjNom(data.objectif_nom);
                    setTempObjMontant(parseFloat(data.objectif_montant));

                    const dettesRes = await axios.get('http://127.0.0.1:8000/api/dettes/', getAuthHeaders());
                    setDettes(dettesRes.data);
                } catch (error) { if (error.response && error.response.status === 401) handleLogout(); }
            };
            fetchData();
        }
    }, [token]);

    const handleEnregistrerDepense = async (e) => {
        e.preventDefault();
        const montantAjoute = parseFloat(montant);
        const nouvelleTransactionAPI = { categorie: categorie, montant: montantAjoute, description: description || '-', date: date };
        try {
            const response = await axios.post('http://127.0.0.1:8000/api/transactions/', nouvelleTransactionAPI, getAuthHeaders());
            setTotalDepenses(totalDepenses + montantAjoute);
            setTransactions([response.data, ...transactions]);
            setShowDepense(false); setMontant(''); setDescription(''); setDate('');
            toast.success('Transaction ajoutée avec succès !');
        } catch (error) { toast.error('Erreur lors de l\'ajout de la transaction.'); }
    };

    const handleSupprimerDepense = async (id, montantSup) => {
        toast((t) => (
            <div>
                <p className="fw-bold mb-2">Confirmer la suppression ?</p>
                <div className="d-flex gap-2">
                    <button className="btn btn-sm btn-danger fw-bold" onClick={async () => {
                        toast.dismiss(t.id);
                        try {
                            await axios.delete(`http://127.0.0.1:8000/api/transactions/${id}/delete/`, getAuthHeaders());
                            setTransactions(transactions.filter(tr => tr.id !== id));
                            setTotalDepenses(totalDepenses - parseFloat(montantSup));
                            toast.success('Transaction supprimée.');
                        } catch (error) { toast.error("Erreur lors de la suppression."); }
                    }}>Supprimer</button>
                    <button className="btn btn-sm btn-light border fw-bold" onClick={() => toast.dismiss(t.id)}>Annuler</button>
                </div>
            </div>
        ), { duration: 5000 });
    };

    const handleAjouterDette = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://127.0.0.1:8000/api/dettes/', { personne: dettePersonne, montant: parseFloat(detteMontant), type_dette: detteType }, getAuthHeaders());
            setDettes([res.data, ...dettes]);
            setShowDette(false); setDettePersonne(''); setDetteMontant('');
            toast.success('Crédit enregistré !');
        } catch (error) { toast.error("Erreur d'enregistrement."); }
    };

    const handleToggleDette = async (id) => {
        try {
            const res = await axios.put(`http://127.0.0.1:8000/api/dettes/${id}/`, {}, getAuthHeaders());
            setDettes(dettes.map(d => d.id === id ? res.data : d));
            if (res.data.est_paye) toast.success('Crédit marqué comme payé !');
        } catch (error) { toast.error("Erreur de modification."); }
    };

    const handleSupprimerDette = async (id) => {
        try {
            await axios.delete(`http://127.0.0.1:8000/api/dettes/${id}/`, getAuthHeaders());
            setDettes(dettes.filter(d => d.id !== id));
            toast.success('Crédit supprimé.');
        } catch (error) { toast.error("Erreur de suppression."); }
    };

    const handleSauvegarderObjectif = async (e) => {
        e.preventDefault();
        const nvMontant = parseFloat(tempObjMontant);
        try {
            await axios.post('http://127.0.0.1:8000/api/budget/', { budget_mensuel: budgetMensuel, objectif_nom: tempObjNom, objectif_montant: nvMontant }, getAuthHeaders());
            setObjectifNom(tempObjNom); setObjectifMontant(nvMontant); setShowObjectif(false);
            toast.success('Objectif mis à jour !');
        } catch (error) { toast.error("Erreur de sauvegarde."); }
    };

    const handleSauvegarderBudget = async (e) => {
        e.preventDefault();
        const nvBudget = parseFloat(tempBudget);
        try {
            await axios.post('http://127.0.0.1:8000/api/budget/', { budget_mensuel: nvBudget, objectif_nom: objectifNom, objectif_montant: objectifMontant }, getAuthHeaders());
            setBudgetMensuel(nvBudget); setShowBudget(false);
            toast.success('Budget mensuel mis à jour !');
        } catch (error) { toast.error("Erreur de sauvegarde."); }
    };

    const handleExportPDF = () => {
        const doc = new jsPDF();
        doc.text("Relevé des Transactions - Budget Pro", 14, 15);
        doc.setFontSize(10);
        doc.text(`Objectif: ${objectifNom} | Total Dépenses: ${totalDepenses} DH`, 14, 22);
        const tableData = transactionsFiltrees.map(t => [ t.date, typeof t.categorie === 'object' ? t.categorie.name : t.categorie, t.description || '-', `${t.montant || t.amount} DH` ]);
        autoTable(doc, { head: [['Date', 'Catégorie', 'Description', 'Montant']], body: tableData, startY: 28, theme: 'striped', headStyles: { fillColor: [37, 99, 235] } });
        doc.save("Releve_Transactions.pdf");
        toast.success('PDF généré avec succès !');
    };

    const handleExportCSV = () => {
        let csvContent = "data:text/csv;charset=utf-8,Date,Catégorie,Description,Montant(DH)\n";
        transactionsFiltrees.forEach(t => {
            const cat = typeof t.categorie === 'object' ? t.categorie.name : t.categorie;
            const desc = t.description || t.name || '-';
            const montant = t.montant || t.amount;
            csvContent += `${t.date},${cat},${desc},${montant}\n`;
        });
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "Budget_Pro_Historique.csv");
        document.body.appendChild(link);
        link.click();
        link.remove();
        toast.success('Fichier Excel téléchargé !');
    };

    const bgTheme = darkMode ? '#0f172a' : '#f8fafc';
    const cardBg = darkMode ? '#1e293b' : '#ffffff';
    const textColor = darkMode ? '#f8fafc' : '#0f172a';
    const mutedColor = darkMode ? '#94a3b8' : '#64748b';
    const borderColor = darkMode ? '#334155' : '#e2e8f0';
    const primaryColor = '#2563eb';

    const totalJeDois = dettes.filter(d => d.type_dette === 'je_dois' && !d.est_paye).reduce((acc, curr) => acc + parseFloat(curr.montant), 0);
    const totalOnMeDoit = dettes.filter(d => d.type_dette === 'on_me_doit' && !d.est_paye).reduce((acc, curr) => acc + parseFloat(curr.montant), 0);

    if (!token) {
        return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="vh-100 d-flex" style={{ fontFamily: 'Inter, sans-serif' }}>
                <Toaster position="top-center" reverseOrder={false} />
                <div className="d-none d-lg-flex flex-column justify-content-center align-items-center w-50 text-white p-5" style={{ backgroundColor: '#0f172a', position: 'relative', overflow: 'hidden' }}>
                    <motion.div animate={{ y: [0, -15, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} style={{ position: 'absolute', top: '-10%', left: '-10%', width: '350px', height: '350px', background: 'radial-gradient(circle, rgba(37,99,235,0.2) 0%, rgba(15,23,42,0) 70%)', borderRadius: '50%' }} />
                    <motion.div animate={{ y: [0, 20, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} style={{ position: 'absolute', bottom: '-15%', right: '-5%', width: '450px', height: '450px', background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, rgba(15,23,42,0) 70%)', borderRadius: '50%' }} />
                    <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} style={{ zIndex: 1, textAlign: 'center' }}>
                        <i className="bi bi-bank display-1 mb-4 d-block text-primary"></i>
                        <h1 className="fw-bolder display-4 mb-3" style={{letterSpacing: '-1px'}}>Budget Pro</h1>
                        <p className="fs-5 text-light opacity-75 mx-auto" style={{ maxWidth: '400px' }}>Solution de gestion financière personnelle. Suivez, analysez et optimisez votre budget en toute sécurité.</p>
                    </motion.div>
                </div>
                <div className="d-flex flex-column justify-content-center align-items-center w-100 w-lg-50 bg-white p-4 p-sm-5">
                    <motion.div initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 }} style={{ maxWidth: '400px', width: '100%' }}>
                        <div className="text-center mb-5 d-lg-none">
                            <i className="bi bi-bank fs-1 text-primary mb-2 d-block"></i>
                            <h2 className="fw-bolder text-dark" style={{letterSpacing: '-1px'}}>Budget Pro</h2>
                        </div>
                        <h3 className="fw-bold text-dark mb-1">{isRegistering ? "Ouverture de compte" : "Espace Client"}</h3>
                        <p className="text-muted mb-4">{isRegistering ? "Veuillez renseigner vos identifiants." : "Authentification requise pour accéder à vos données."}</p>
                        <Form onSubmit={isRegistering ? handleRegister : handleLogin}>
                            <Form.Group className="mb-3">
                                <Form.Label className="small fw-bold text-muted" style={{letterSpacing: '0.5px'}}>IDENTIFIANT</Form.Label>
                                <div className="input-group shadow-sm hover-lift" style={{borderRadius: '8px', transition: 'all 0.3s ease'}}>
                                    <span className="input-group-text bg-white border-end-0 text-muted px-3"><i className="bi bi-person"></i></span>
                                    <Form.Control type="text" required placeholder="Saisir votre identifiant" value={isRegistering ? regUsername : loginUsername} onChange={(e) => isRegistering ? setRegUsername(e.target.value) : setLoginUsername(e.target.value)} className="py-2 bg-white border-start-0 shadow-none" />
                                </div>
                            </Form.Group>
                            <Form.Group className="mb-4">
                                <Form.Label className="small fw-bold text-muted" style={{letterSpacing: '0.5px'}}>MOT DE PASSE</Form.Label>
                                <div className="input-group shadow-sm hover-lift" style={{borderRadius: '8px', transition: 'all 0.3s ease'}}>
                                    <span className="input-group-text bg-white border-end-0 text-muted px-3"><i className="bi bi-lock"></i></span>
                                    <Form.Control type="password" required placeholder="••••••••" value={isRegistering ? regPassword : loginPassword} onChange={(e) => isRegistering ? setRegPassword(e.target.value) : setLoginPassword(e.target.value)} className="py-2 bg-white border-start-0 shadow-none" />
                                </div>
                            </Form.Group>
                            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.95 }} type="submit" className="w-100 py-2 fw-bold text-white border-0 shadow-sm" style={{ backgroundColor: primaryColor, fontSize: '1rem', borderRadius: '8px' }}>
                                {isRegistering ? "Créer l'accès" : "Connexion sécurisée"} <i className="bi bi-shield-lock ms-1"></i>
                            </motion.button>
                        </Form>
                        <div className="text-center mt-4">
                            <Button variant="link" className="text-decoration-none small fw-bold p-0 btn-click-anim" style={{color: primaryColor}} onClick={() => setIsRegistering(!isRegistering)}>
                                {isRegistering ? "J'ai déjà un compte" : "Créer un nouveau compte"}
                            </Button>
                        </div>
                    </motion.div>
                </div>
            </motion.div>
        );
    }
    
    return (
        <>
        <style>{customStyles}</style>
        <div style={{ backgroundColor: bgTheme, minHeight: '100vh', display: 'flex', flexDirection: 'column', transition: 'background-color 0.4s ease', fontFamily: 'Inter, sans-serif' }}>
            <Toaster position="top-right" reverseOrder={false} />
            <Container className="pt-4 flex-grow-1">
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
                    <div>
                        <h3 className="fw-bolder mb-1" style={{ color: textColor, letterSpacing: '-0.5px' }}>Tableau de bord</h3>
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="d-inline-block">
                            <Badge bg={darkMode ? "dark" : "white"} className="border px-3 py-2 shadow-sm rounded-pill text-capitalize" style={{ cursor: 'pointer', color: primaryColor, borderColor: primaryColor }} onClick={() => setShowPrevisions(true)}>
                                <i className="bi bi-bar-chart-line me-1"></i> Analyse & Projections ({moisActuel})
                            </Badge>
                        </motion.div>
                    </div>
                    <div className="d-flex align-items-center gap-3">
                        <div className="d-flex align-items-center gap-2 pe-3 border-end" style={{borderColor: borderColor}}>
                            <Button variant="link" className="p-0 text-decoration-none" style={{color: isConfidential ? primaryColor : mutedColor}} onClick={() => setIsConfidential(!isConfidential)} title="Mode Confidentiel">
                                <i className={`bi bi-eye${isConfidential ? '-slash-fill' : ''} fs-5 hover-lift`}></i>
                            </Button>
                            <Form.Select size="sm" value={currency} onChange={(e) => setCurrency(e.target.value)} className="shadow-none border-0 fw-bold hover-lift" style={{backgroundColor: darkMode ? '#1e293b' : '#f1f5f9', color: primaryColor, cursor: 'pointer', borderRadius: '8px'}}>
                                <option value="MAD">MAD</option><option value="EUR">EUR</option><option value="USD">USD</option>
                            </Form.Select>
                        </div>
                        <div className={`d-none d-md-flex flex-column align-items-end ${darkMode ? 'text-light' : 'text-dark'} pe-3 border-end`} style={{borderColor: borderColor}}>
                            <span className="fw-bold text-capitalize" style={{fontSize: '0.85rem'}}><i className="bi bi-calendar-event me-1 text-muted"></i> {formattedDate}</span>
                            <span className="fw-bold text-muted" style={{fontSize: '0.80rem'}}><i className="bi bi-clock me-1"></i> {formattedTime}</span>
                        </div>
                        <div className="form-check form-switch fs-5 p-0 m-0">
                            <input className="form-check-input ms-2 mt-1 shadow-none" type="checkbox" role="switch" checked={darkMode} onChange={() => setDarkMode(!darkMode)} style={{cursor:'pointer'}} title="Mode Sombre" />
                        </div>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="btn btn-outline-danger rounded-circle shadow-sm d-flex justify-content-center align-items-center" style={{width: '40px', height: '40px'}} onClick={handleLogout} title="Déconnexion">
                            <i className="bi bi-power fs-5"></i>
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn text-white rounded shadow-sm border-0 px-3 fw-bold" style={{backgroundColor: primaryColor}} onClick={() => setShowDepense(true)}>
                            <i className="bi bi-plus-circle me-2"></i> Transaction
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn text-white rounded shadow-sm border-0 px-3 fw-bold" style={{backgroundColor: '#eab308'}} onClick={() => setShowDette(true)}>
                            <i className="bi bi-bookmark-plus me-2"></i> Crédit
                        </motion.button>
                    </div>
                </motion.div>

                <motion.div variants={containerVariants} initial="hidden" animate="show" className="row mb-4">
                    <Col md={3} className="mb-3">
                        <motion.div variants={itemVariants} whileHover={{ y: -5, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }} className="card border-0 shadow-sm h-100" style={{backgroundColor: cardBg, borderRadius: '12px'}}>
                            <Card.Body className="p-4">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <p className="fw-bold mb-0 text-muted" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>BUDGET MENSUEL</p>
                                    <div className="rounded d-flex align-items-center justify-content-center" style={{width: '32px', height: '32px', backgroundColor: darkMode ? '#334155' : '#f1f5f9', color: mutedColor}}><i className="bi bi-wallet2 fs-6"></i></div>
                                </div>
                                <h3 className="fw-bolder mb-1" style={{ color: textColor }}>{formatMoney(budgetMensuel).value} <span className="fs-6 text-muted fw-normal">{formatMoney(budgetMensuel).symbol}</span></h3>
                                <Button variant="link" size="sm" className="p-0 text-decoration-none fw-bold" style={{color: primaryColor, fontSize: '0.8rem'}} onClick={() => { setTempBudget(budgetMensuel); setShowBudget(true); }}>Ajuster le budget</Button>
                            </Card.Body>
                        </motion.div>
                    </Col>
                    <Col md={3} className="mb-3">
                        <motion.div variants={itemVariants} whileHover={{ y: -5, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }} className="card border-0 shadow-sm h-100" style={{backgroundColor: cardBg, borderRadius: '12px'}}>
                            <Card.Body className="p-4">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <p className="fw-bold mb-0 text-muted" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>DÉPENSES</p>
                                    <div className="rounded d-flex align-items-center justify-content-center" style={{width: '32px', height: '32px', backgroundColor: darkMode ? '#7f1d1d' : '#fee2e2', color: '#dc2626'}}><i className="bi bi-graph-down-arrow fs-6"></i></div>
                                </div>
                                <h3 className="fw-bolder mb-1" style={{ color: '#dc2626' }}>{formatMoney(totalDepenses).value} <span className="fs-6 text-muted fw-normal">{formatMoney(totalDepenses).symbol}</span></h3>
                                <Badge bg={pourcentageConsomme > 85 ? "danger" : "warning"} className="px-2 py-1 mt-1 fw-medium">{pourcentageConsomme} % consommé</Badge>
                            </Card.Body>
                        </motion.div>
                    </Col>
                    <Col md={3} className="mb-3">
                        <motion.div variants={itemVariants} whileHover={{ y: -5, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }} className="card border-0 shadow-sm h-100" style={{backgroundColor: cardBg, borderRadius: '12px'}}>
                            <Card.Body className="p-4">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <p className="fw-bold mb-0 text-muted" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>ÉCONOMIES</p>
                                    <div className="rounded d-flex align-items-center justify-content-center" style={{width: '32px', height: '32px', backgroundColor: darkMode ? '#14532d' : '#dcfce7', color: '#16a34a'}}><i className="bi bi-safe fs-6"></i></div>
                                </div>
                                <h3 className="fw-bolder mb-1" style={{ color: '#16a34a' }}>+ {formatMoney(economies).value} <span className="fs-6 text-muted fw-normal">{formatMoney(economies).symbol}</span></h3>
                                <span className="small text-muted fw-medium">Épargne totale</span>
                            </Card.Body>
                        </motion.div>
                    </Col>
                    <Col md={3} className="mb-3">
                        <motion.div variants={itemVariants} whileHover={{ y: -5, boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }} className="card border-0 shadow-sm h-100" style={{backgroundColor: cardBg, borderRadius: '12px'}}>
                            <Card.Body className="p-4">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <p className="fw-bold mb-0 text-muted" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>RESTE À VIVRE</p>
                                    <div className="rounded d-flex align-items-center justify-content-center" style={{width: '32px', height: '32px', backgroundColor: darkMode ? '#1e3a8a' : '#dbeafe', color: primaryColor}}><i className="bi bi-cash-stack fs-6"></i></div>
                                </div>
                                <h3 className="fw-bolder mb-1" style={{ color: resteAVivre < 0 ? '#dc2626' : primaryColor }}>{formatMoney(resteAVivre).value} <span className="fs-6 text-muted fw-normal">{formatMoney(resteAVivre).symbol}</span></h3>
                                <span className="small text-muted fw-medium">Disponible ce mois</span>
                            </Card.Body>
                        </motion.div>
                    </Col>
                </motion.div>

                <motion.div variants={containerVariants} initial="hidden" animate="show" className="row mb-4">
                    <Col md={8} className="mb-3">
                        <motion.div variants={itemVariants} className="card border-0 shadow-sm h-100" style={{backgroundColor: cardBg, borderRadius: '12px'}}>
                            <Card.Body className="p-4 d-flex flex-column">
                                <h6 className="fw-bold mb-4" style={{ color: textColor }}>Évolution des dépenses</h6>
                                <div style={{ height: '350px', flexGrow: 1 }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={dynamicChartData} margin={{ top: 20, right: 30, left: -20, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={borderColor} />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: mutedColor, fontSize: 12}} dy={10} />
                                            <YAxis axisLine={false} tickLine={false} tick={{fill: mutedColor, fontSize: 12}} domain={[0, dataMax => Math.max(dataMax, budgetMensuel + 200)]} />
                                            <RechartsTooltip />
                                            <ReferenceLine y={budgetMensuel} stroke="#ef4444" strokeDasharray="5 5" label={{ position: 'insideTopLeft', value: 'Plafond Mensuel', fill: '#fff', fontSize: 10, backgroundColor: '#ef4444', padding: 5, borderRadius: '4px' }} />
                                            <Line type="monotone" dataKey="depense" stroke={primaryColor} strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </Card.Body>
                        </motion.div>
                    </Col>
                    <Col md={4} className="mb-3">
                        <motion.div variants={itemVariants} className="card border-0 shadow-sm h-100" style={{backgroundColor: cardBg, borderRadius: '12px'}}>
                            <Card.Body className="p-4">
                                <h6 className="fw-bold mb-4" style={{ color: textColor }}>Répartition par catégorie</h6>
                                <div style={{ height: '200px', display: 'flex', justifyContent: 'center' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={dynamicPieData} innerRadius={65} outerRadius={85} paddingAngle={2} dataKey="value" stroke="none">
                                                {dynamicPieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                            </Pie>
                                            <RechartsTooltip content={<CustomPieTooltip />} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="mt-4 mb-4">
                                    {dynamicPieData.map((item, index) => (
                                        <div key={index} className="d-flex justify-content-between align-items-center mb-2">
                                            <div className="d-flex align-items-center gap-2">
                                                <div style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: item.color }}></div>
                                                <span style={{ fontSize: '0.85rem', color: mutedColor, fontWeight: '500' }}>{item.name}</span>
                                            </div>
                                            <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: textColor }}>{formatMoney(item.montant).value} {formatMoney(item.montant).symbol}</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-4 pt-4 border-top" style={{borderColor: borderColor}}>
                                    <div className="mb-2">
                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: mutedColor }}>Objectif: <span style={{color: textColor}}>{objectifNom}</span></span>
                                            <Button variant="link" size="sm" className="p-0 text-decoration-none fw-bold btn-click-anim" style={{color: primaryColor, fontSize: '0.8rem'}} onClick={() => { setTempObjNom(objectifNom); setTempObjMontant(objectifMontant); setShowObjectif(true); }}>Gérer</Button>
                                        </div>
                                        <div className="d-flex justify-content-between mb-1" style={{ fontSize: '0.75rem', color: mutedColor }}>
                                            <span>Progression ({formatMoney(economies).value} / {formatMoney(objectifMontant).value} {formatMoney(objectifMontant).symbol})</span>
                                            <span className="fw-bold" style={{color: primaryColor}}>{pourcentageObjectif} %</span>
                                        </div>
                                        <ProgressBar now={pourcentageObjectif} style={{ height: '6px', backgroundColor: darkMode ? '#334155' : '#e2e8f0' }} />
                                    </div>
                                </div>
                            </Card.Body>
                        </motion.div>
                    </Col>
                </motion.div>

                <Row className="mb-4">
                    <Col md={12}>
                        <motion.div variants={itemVariants} className="card border-0 shadow-sm" style={{backgroundColor: cardBg, borderRadius: '12px'}}>
                            <Card.Body className="p-4">
                                <h6 className="fw-bold mb-4" style={{ color: textColor }}>Carnet de Dettes & Crédits</h6>
                                <Row>
                                    <Col md={6} className="mb-3 mb-md-0 border-end" style={{borderColor: borderColor}}>
                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                            <h6 className="fw-bold text-danger mb-0"><i className="bi bi-arrow-up-right-circle-fill me-2"></i>Je dois rembourser</h6>
                                            <span className="fw-bold text-danger">{formatMoney(totalJeDois).value} {formatMoney(totalJeDois).symbol}</span>
                                        </div>
                                        {dettes.filter(d => d.type_dette === 'je_dois').length === 0 ? (
                                            <p className="text-muted small text-center py-3">Aucune dette enregistrée.</p>
                                        ) : (
                                            <ul className="list-unstyled mb-0">
                                                {dettes.filter(d => d.type_dette === 'je_dois').map(d => (
                                                    <li key={d.id} className={`d-flex justify-content-between align-items-center p-3 mb-2 rounded border shadow-sm ${d.est_paye ? 'dette-payee' : 'hover-lift'}`} style={{backgroundColor: darkMode ? '#0f172a' : '#fff', borderColor: borderColor}}>
                                                        <div>
                                                            <span className="fw-bold d-block" style={{color: textColor}}>{d.personne}</span>
                                                            <span className="small text-muted">{d.date_creation}</span>
                                                        </div>
                                                        <div className="d-flex align-items-center gap-3">
                                                            <span className="fw-bold text-danger">{formatMoney(d.montant).value} {formatMoney(d.montant).symbol}</span>
                                                            <motion.button whileTap={{scale: 0.9}} className={`btn btn-sm ${d.est_paye ? 'btn-success' : 'btn-outline-secondary rounded-circle'}`} style={{width:'32px', height:'32px', padding:0}} onClick={() => handleToggleDette(d.id)}>
                                                                <i className={`bi ${d.est_paye ? 'bi-check-lg' : 'bi-check2'}`}></i>
                                                            </motion.button>
                                                            <motion.button whileTap={{scale: 0.9}} className="btn btn-sm btn-link text-danger p-0" onClick={() => handleSupprimerDette(d.id)}><i className="bi bi-trash"></i></motion.button>
                                                        </div>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </Col>
                                    <Col md={6}>
                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                            <h6 className="fw-bold text-success mb-0"><i className="bi bi-arrow-down-left-circle-fill me-2"></i>On me doit</h6>
                                            <span className="fw-bold text-success">{formatMoney(totalOnMeDoit).value} {formatMoney(totalOnMeDoit).symbol}</span>
                                        </div>
                                        {dettes.filter(d => d.type_dette === 'on_me_doit').length === 0 ? (
                                            <p className="text-muted small text-center py-3">Aucun crédit enregistré.</p>
                                        ) : (
                                            <ul className="list-unstyled mb-0">
                                                {dettes.filter(d => d.type_dette === 'on_me_doit').map(d => (
                                                    <li key={d.id} className={`d-flex justify-content-between align-items-center p-3 mb-2 rounded border shadow-sm ${d.est_paye ? 'dette-payee' : 'hover-lift'}`} style={{backgroundColor: darkMode ? '#0f172a' : '#fff', borderColor: borderColor}}>
                                                        <div>
                                                            <span className="fw-bold d-block" style={{color: textColor}}>{d.personne}</span>
                                                            <span className="small text-muted">{d.date_creation}</span>
                                                        </div>
                                                        <div className="d-flex align-items-center gap-3">
                                                            <span className="fw-bold text-success">{formatMoney(d.montant).value} {formatMoney(d.montant).symbol}</span>
                                                            <motion.button whileTap={{scale: 0.9}} className={`btn btn-sm ${d.est_paye ? 'btn-success' : 'btn-outline-secondary rounded-circle'}`} style={{width:'32px', height:'32px', padding:0}} onClick={() => handleToggleDette(d.id)}>
                                                                <i className={`bi ${d.est_paye ? 'bi-check-lg' : 'bi-check2'}`}></i>
                                                            </motion.button>
                                                            <motion.button whileTap={{scale: 0.9}} className="btn btn-sm btn-link text-danger p-0" onClick={() => handleSupprimerDette(d.id)}><i className="bi bi-trash"></i></motion.button>
                                                        </div>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </Col>
                                </Row>
                            </Card.Body>
                        </motion.div>
                    </Col>
                </Row>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="row mt-2 mb-5">
                    <Col>
                        <Card className="border-0 shadow-sm hover-lift" style={{backgroundColor: cardBg, borderRadius: '12px'}}>
                            <Card.Body className="p-4">
                                <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
                                    <h6 className="fw-bold mb-0" style={{ color: textColor }}>Historique des transactions</h6>
                                    <div className="d-flex gap-2">
                                        <div className="input-group input-group-sm shadow-sm hover-lift" style={{width: '200px'}}>
                                            <span className="input-group-text border-0 bg-light text-muted"><i className="bi bi-search"></i></span>
                                            <Form.Control type="text" placeholder="Rechercher..." value={recherche} onChange={(e) => setRecherche(e.target.value)} className="border-0 bg-light shadow-none" style={{transition: 'all 0.3s ease'}} />
                                        </div>
                                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn btn-light btn-sm fw-bold shadow-sm border d-flex align-items-center gap-1" onClick={handleExportCSV} title="Exporter Excel">
                                            <i className="bi bi-file-earmark-excel text-success"></i> <span className="d-none d-md-inline">Excel</span>
                                        </motion.button>
                                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn btn-light btn-sm fw-bold shadow-sm border d-flex align-items-center gap-1" onClick={handleExportPDF} title="Exporter PDF">
                                            <i className="bi bi-file-earmark-pdf text-danger"></i> <span className="d-none d-md-inline">PDF</span>
                                        </motion.button>
                                    </div>
                                </div>
                                <Table hover responsive className={`align-middle border-light ${darkMode ? 'table-dark' : ''}`}>
                                    <thead style={{ fontSize: '0.80rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        <tr>
                                            <th className="border-0 text-muted pb-3">Date</th>
                                            <th className="border-0 text-muted pb-3">Catégorie</th>
                                            <th className="border-0 text-muted pb-3">Description</th>
                                            <th className="border-0 text-muted text-end pb-3">Montant</th>
                                            <th className="border-0 text-muted text-center pb-3">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {transactionsFiltrees.length === 0 ? (
                                            <tr><td colSpan="5" className="text-center text-muted py-5"><i className="bi bi-inbox fs-3 d-block mb-2"></i> Aucune transaction.</td></tr>
                                        ) : (
                                            transactionsFiltrees.map(t => (
                                                <tr key={t.id} className="row-hover-anim">
                                                    <td className="fw-medium small" style={{color: mutedColor}}>{t.date}</td>
                                                    <td><Badge bg={darkMode ? "secondary" : "light"} text={darkMode ? "light" : "dark"} className="border px-2 py-1 fw-medium shadow-sm">{typeof t.categorie === 'object' ? t.categorie.name : t.categorie}</Badge></td>
                                                    <td className="fw-medium small" style={{color: textColor}}>{t.description || t.name}</td>
                                                    <td className="text-end fw-bold small text-danger">- {formatMoney(t.montant || t.amount).value} {formatMoney(t.montant || t.amount).symbol}</td>
                                                    <td className="text-center">
                                                        <motion.button whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} className="btn btn-link btn-sm p-0 text-danger" onClick={() => handleSupprimerDepense(t.id, (t.montant || t.amount))}><i className="bi bi-trash"></i></motion.button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </Table>
                            </Card.Body>
                        </Card>
                    </Col>
                </motion.div>

            </Container>

            <footer className="mt-auto pt-5 pb-3 border-top" style={{ backgroundColor: darkMode ? '#0f172a' : '#ffffff', borderColor: borderColor }}>
                <Container>
                    <Row className="mb-4">
                        <Col lg={4} className="mb-4 mb-lg-0 pe-lg-4">
                            <div className="d-flex align-items-center mb-3">
                                <i className="bi bi-bank fs-3 me-2" style={{color: primaryColor}}></i>
                                <h5 className="fw-bolder mb-0" style={{ color: textColor, letterSpacing: '-0.5px' }}>Budget Pro</h5>
                            </div>
                            <p className="text-muted small mb-3" style={{lineHeight: '1.6'}}>Solution complète de gestion financière personnelle. Suivez vos dépenses en temps réel, configurez des objectifs d'épargne et utilisez l'analyse prédictive pour optimiser votre avenir.</p>
                            <Badge bg="primary" className="rounded-pill px-3 py-2 bg-opacity-10 text-primary border border-primary">Version 1.0 - Projet 3IIR EMSI</Badge>
                        </Col>
                        <Col lg={4} className="mb-4 mb-lg-0 px-lg-4 border-start border-end" style={{borderLeftColor: borderColor, borderRightColor: borderColor}}>
                            <h6 className="fw-bold mb-3" style={{color: textColor}}>Sécurité & Données</h6>
                            <ul className="list-unstyled mb-0 small text-muted">
                                <li className="mb-2 d-flex align-items-center"><i className="bi bi-shield-lock-fill text-success me-2 fs-6"></i> Chiffrement de bout en bout (JWT)</li>
                                <li className="mb-2 d-flex align-items-center"><i className="bi bi-server text-primary me-2 fs-6"></i> Hébergement Sécurisé Privé</li>
                                <li className="d-flex align-items-center"><i className="bi bi-eye-slash-fill text-warning me-2 fs-6"></i> Mode Confidentiel (Masquage)</li>
                            </ul>
                        </Col>
                        <Col lg={4} className="ps-lg-4">
                            <h6 className="fw-bold mb-3" style={{color: textColor}}>Support Technique</h6>
                            <p className="text-muted small mb-3">Notre équipe est disponible pour vous assister avec votre compte ou toute autre question.</p>
                            <div className="d-flex flex-column gap-2">
                                <div className="d-flex align-items-center text-muted small fw-medium"><i className="bi bi-envelope-fill me-2 fs-6" style={{color: primaryColor}}></i> support@budgetpro.ma</div>
                                <div className="d-flex align-items-center text-muted small fw-medium"><i className="bi bi-telephone-fill me-2 text-success fs-6"></i> +212 5 22 00 00 00</div>
                            </div>
                        </Col>
                    </Row>
                    <div className="pt-3 border-top d-flex flex-column flex-md-row justify-content-between align-items-center" style={{borderColor: borderColor}}>
                        <span className="text-muted small mb-2 mb-md-0 fw-medium">&copy; {new Date().getFullYear()} Budget Pro. Tous droits réservés.</span>
                        <div className="d-flex gap-3">
                            <span className="text-muted hover-lift" style={{cursor: 'pointer'}}><i className="bi bi-github fs-5"></i></span>
                            <span className="text-muted hover-lift" style={{cursor: 'pointer'}}><i className="bi bi-linkedin fs-5"></i></span>
                            <span className="text-muted hover-lift" style={{cursor: 'pointer'}}><i className="bi bi-globe fs-5"></i></span>
                        </div>
                    </div>
                </Container>
            </footer>

            <Modal show={showDette} onHide={() => setShowDette(false)} centered>
                <Modal.Header closeButton className="border-0 pb-0"><Modal.Title className="fw-bold fs-5">Ajouter un crédit/dette</Modal.Title></Modal.Header>
                <Modal.Body className="p-4">
                    <Form onSubmit={handleAjouterDette}>
                        <Form.Group className="mb-3">
                            <Form.Label className="small fw-bold text-muted">Nom de la personne</Form.Label>
                            <Form.Control type="text" required value={dettePersonne} onChange={(e) => setDettePersonne(e.target.value)} className="shadow-none bg-light border-0 hover-lift" style={{borderRadius: '8px'}} />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label className="small fw-bold text-muted">Montant (DH)</Form.Label>
                            <Form.Control type="number" required value={detteMontant} onChange={(e) => setDetteMontant(e.target.value)} className="shadow-none bg-light border-0 hover-lift" style={{borderRadius: '8px'}} />
                        </Form.Group>
                        <Form.Group className="mb-4">
                            <Form.Label className="small fw-bold text-muted">Type de crédit</Form.Label>
                            <Form.Select value={detteType} onChange={(e) => setDetteType(e.target.value)} className="shadow-none bg-light border-0 hover-lift" style={{borderRadius: '8px'}}>
                                <option value="je_dois">Je dois rembourser (Dette)</option>
                                <option value="on_me_doit">On me doit (Crédit)</option>
                            </Form.Select>
                        </Form.Group>
                        <Button type="submit" className="w-100 fw-bold border-0 shadow-sm btn-click-anim" style={{backgroundColor: '#eab308', borderRadius: '8px'}}>Enregistrer</Button>
                    </Form>
                </Modal.Body>
            </Modal>

            <Modal show={showDepense} onHide={() => setShowDepense(false)} centered>
                <Modal.Header closeButton className="border-0 pb-0"><Modal.Title className="fw-bold fs-5">Saisir une transaction</Modal.Title></Modal.Header>
                <Modal.Body className="p-4">
                    <Form onSubmit={handleEnregistrerDepense}>
                        <Form.Group className="mb-3"><Form.Label className="small fw-bold text-muted">Montant (DH)</Form.Label><Form.Control type="number" required value={montant} onChange={(e) => setMontant(e.target.value)} className="shadow-none bg-light border-0 hover-lift" style={{borderRadius: '8px'}} /></Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label className="small fw-bold text-muted">Catégorie</Form.Label>
                            <Form.Select value={categorie} onChange={(e) => setCategorie(e.target.value)} className="shadow-none bg-light border-0 hover-lift" style={{borderRadius: '8px'}}>
                                <option>Alimentation</option><option>Transport</option><option>Sorties & Loisirs</option><option>Factures</option>
                            </Form.Select>
                        </Form.Group>
                        <Form.Group className="mb-3"><Form.Label className="small fw-bold text-muted">Libellé (Optionnel)</Form.Label><Form.Control type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="shadow-none bg-light border-0 hover-lift" style={{borderRadius: '8px'}} /></Form.Group>
                        <Form.Group className="mb-4"><Form.Label className="small fw-bold text-muted">Date de l'opération</Form.Label><Form.Control type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="shadow-none bg-light border-0 hover-lift" style={{borderRadius: '8px'}} /></Form.Group>
                        <Button type="submit" className="w-100 fw-bold border-0 shadow-sm btn-click-anim" style={{backgroundColor: primaryColor, borderRadius: '8px'}}>Valider l'opération</Button>
                    </Form>
                </Modal.Body>
            </Modal>

            <Modal show={showObjectif} onHide={() => setShowObjectif(false)} centered>
                <Modal.Header closeButton className="border-0 pb-0"><Modal.Title className="fw-bold fs-5">Configuration de l'Objectif</Modal.Title></Modal.Header>
                <Modal.Body className="p-4">
                    <Form onSubmit={handleSauvegarderObjectif}>
                        <Form.Group className="mb-3"><Form.Control type="text" required placeholder="Nom (Ex: Véhicule)" value={tempObjNom} onChange={(e) => setTempObjNom(e.target.value)} className="shadow-none bg-light border-0 hover-lift" style={{borderRadius: '8px'}} /></Form.Group>
                        <Form.Group className="mb-4"><Form.Control type="number" required placeholder="Montant Cible (DH)" value={tempObjMontant} onChange={(e) => setTempObjMontant(e.target.value)} className="shadow-none bg-light border-0 hover-lift" style={{borderRadius: '8px'}} /></Form.Group>
                        <Button type="submit" variant="success" className="w-100 fw-bold border-0 btn-click-anim" style={{borderRadius: '8px'}}>Enregistrer</Button>
                    </Form>
                </Modal.Body>
            </Modal>

            <Modal show={showBudget} onHide={() => setShowBudget(false)} centered>
                <Modal.Header closeButton className="border-0 pb-0"><Modal.Title className="fw-bold fs-5">Paramétrage du Budget</Modal.Title></Modal.Header>
                <Modal.Body className="p-4">
                    <Form onSubmit={handleSauvegarderBudget}>
                        <Form.Group className="mb-4"><Form.Label className="small fw-bold text-muted">Plafond mensuel autorisé (DH)</Form.Label><Form.Control type="number" required value={tempBudget} onChange={(e) => setTempBudget(e.target.value)} className="shadow-none bg-light border-0 hover-lift" style={{borderRadius: '8px'}} /></Form.Group>
                        <Button type="submit" className="w-100 fw-bold border-0 btn-click-anim" style={{backgroundColor: primaryColor, borderRadius: '8px'}}>Appliquer</Button>
                    </Form>
                </Modal.Body>
            </Modal>

            <Modal show={showPrevisions} onHide={() => setShowPrevisions(false)} centered size="lg">
                <Modal.Header closeButton className="border-0 pb-0" style={{backgroundColor: cardBg}}><Modal.Title className="fw-bold fs-5" style={{color: textColor}}><i className="bi bi-graph-up-arrow me-2 text-primary"></i> Analyse & Projections</Modal.Title></Modal.Header>
                <Modal.Body style={{backgroundColor: cardBg}}>
                    <Tabs defaultActiveKey="predictions" className="mb-4 fw-medium">
                        <Tab eventKey="passe" title={`Période Précédente (${predictionChartData[0].name})`}>
                            <div className="text-center py-5 text-muted animate-fade-up">
                                <i className="bi bi-file-earmark-bar-graph fs-1 mb-3 d-block text-secondary"></i>
                                <h6 className="fw-bold" style={{color: textColor}}>Données indisponibles pour {predictionChartData[0].name}</h6>
                            </div>
                        </Tab>
                        <Tab eventKey="predictions" title={`Analyse Prédictive`}>
                            <Row className="mb-4 mt-4 animate-fade-up">
                                <Col md={12}>
                                    <Card className="border-0 shadow-sm" style={{backgroundColor: cardBg, borderRadius: '12px'}}>
                                        <Card.Body className="p-4">
                                            <h6 className="fw-bold mb-4" style={{ fontSize: '0.80rem', color: mutedColor, letterSpacing: '1px' }}>PROJECTION FINANCIÈRE ({objectifNom.toUpperCase()})</h6>
                                            <div style={{ height: '300px' }}>
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <AreaChart data={predictionChartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                                                        <defs>
                                                            <linearGradient id="colorEpargne" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={primaryColor} stopOpacity={0.4}/><stop offset="95%" stopColor={primaryColor} stopOpacity={0}/></linearGradient>
                                                        </defs>
                                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: mutedColor, fontSize: 12}} dy={10} />
                                                        <YAxis axisLine={false} tickLine={false} tick={{fill: mutedColor, fontSize: 12}} />
                                                        <RechartsTooltip content={<CustomPredictionTooltip />} />
                                                        <ReferenceLine y={objectifMontant} stroke="#dc2626" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: `Cible: ${formatMoney(objectifMontant).value}`, fill: '#dc2626', fontSize: 12, fontWeight: 'bold' }} />
                                                        <Area type="monotone" dataKey="epargne" stroke={primaryColor} fillOpacity={1} fill="url(#colorEpargne)" strokeWidth={3} />
                                                    </AreaChart>
                                                </ResponsiveContainer>
                                            </div>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            </Row>
                            
                            <Card className="border-0 shadow-sm animate-fade-up" style={{backgroundColor: cardBg, borderRadius: '12px', animationDelay: '0.2s'}}>
                                <Card.Body className="p-4 d-flex gap-3 align-items-center">
                                    <div className="d-none d-sm-block">
                                        <div className="rounded d-flex align-items-center justify-content-center hover-lift" style={{width: '45px', height: '45px', backgroundColor: darkMode ? '#334155' : '#e0e7ff', color: primaryColor}}>
                                            <i className="bi bi-shield-check fs-4"></i>
                                        </div>
                                    </div>
                                    <div>
                                        <h6 className="fw-bold mb-1" style={{ color: textColor, fontSize: '0.9rem' }}>Recommandations Systèmes</h6>
                                        {epargneEstimee <= 0 ? (
                                            <p className="text-danger mb-0 small fw-medium">Déficit détecté. Le système ne peut pas projeter l'atteinte de l'objectif. Veuillez réduire vos charges courantes.</p>
                                        ) : pourcentageConsomme > 80 ? (
                                            <p className="text-warning mb-0 small fw-medium">Marge de manœuvre faible ({formatMoney(epargneEstimee).value} {formatMoney(epargneEstimee).symbol} d'épargne). L'objectif sera atteint dans <strong>{moisRestants} mois</strong>. Une optimisation des dépenses est recommandée.</p>
                                        ) : (
                                            <p className="text-success mb-0 small fw-medium">Gestion optimale. Capacité d'épargne de {formatMoney(epargneEstimee).value} {formatMoney(epargneEstimee).symbol}/mois. L'objectif sera atteint dans environ <strong>{moisRestants} mois</strong>.</p>
                                        )}
                                    </div>
                                </Card.Body>
                            </Card>
                        </Tab>
                    </Tabs>
                </Modal.Body>
            </Modal>

        </div>
        </>
    );
}

export default HomeScreen;