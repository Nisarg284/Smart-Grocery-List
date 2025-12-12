import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import useGrocerySocket from '../hooks/useGrocerySocket';
import { useAuth } from '../context/AuthContext';
import {
    ShoppingCart, Plus, Check, Trash2, ChevronLeft,
    Wifi, WifiOff, Bell, Users, Copy, Share2, User
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GroceryList() {
    const { groupId } = useParams();
    const [items, setItems] = useState([]);
    const [newItem, setNewItem] = useState('');
    const [group, setGroup] = useState(null);
    const [copiedCode, setCopiedCode] = useState(false);
    const [typingUsers, setTypingUsers] = useState([]);
    const typingTimeoutRef = useRef({});
    const { user } = useAuth();

    useEffect(() => {
        axios.get(`http://localhost:8080/api/groups/${groupId}`)
            .then(res => {
                setGroup(res.data);
                setItems(res.data.items || []);
            })
            .catch(err => console.error(err));
    }, [groupId]);

    const handleSocketEvent = (event) => {
        if (event.type === 'ADD') {
            setItems(prev => {
                if (prev.some(item => item.id === event.payload.id)) return prev;
                return [...prev, event.payload];
            });
        } else if (event.type === 'UPDATE') {
            setItems(prev => prev.map(i => i.id === event.payload.id ? event.payload : i));
        } else if (event.type === 'DELETE') {
            setItems(prev => prev.filter(i => i.id !== event.payload));
        } else if (event.type === 'NOTIFICATION') {
            // Could use a toast here
            alert(event.payload);
        } else if (event.type === 'TYPING') {
            const userName = event.payload;
            if (user && userName === user.name) return; // Ignore self

            setTypingUsers(prev => {
                if (!prev.includes(userName)) return [...prev, userName];
                return prev;
            });

            // Clear existing timeout for this user
            if (typingTimeoutRef.current[userName]) {
                clearTimeout(typingTimeoutRef.current[userName]);
            }

            // Set new timeout to remove user
            typingTimeoutRef.current[userName] = setTimeout(() => {
                setTypingUsers(prev => prev.filter(u => u !== userName));
            }, 3000);
        }
    };

    const { sendMessage, connected } = useGrocerySocket(groupId, handleSocketEvent);

    const handleTyping = (e) => {
        setNewItem(e.target.value);
        // Throttle typing events? For now, just send.
        // Ideally debounce this, but for "live" feel, sending on every few chars is okay.
        // Let's debounce slightly to avoid flooding.
        if (Math.random() > 0.7) { // Simple throttle
            sendMessage(`/app/list/${groupId}/typing`, {});
        }
    };

    const addItem = (e) => {
        e.preventDefault();
        if (!newItem.trim()) return;
        sendMessage(`/app/list/${groupId}/add`, { name: newItem });
        setNewItem('');
    };

    const toggleItem = (itemId) => {
        sendMessage(`/app/list/${groupId}/toggle`, itemId);
    };

    const deleteItem = (itemId) => {
        sendMessage(`/app/list/${groupId}/delete`, itemId);
    };

    const notifyShopping = () => {
        sendMessage(`/app/list/${groupId}/shop`, {});
    };

    const copyInviteCode = () => {
        if (group?.inviteCode) {
            navigator.clipboard.writeText(group.inviteCode);
            setCopiedCode(true);
            setTimeout(() => setCopiedCode(false), 2000);
        }
    };

    if (!group) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
            </div>
        );
    }

    const pendingItems = items.filter(i => i.status !== 'BOUGHT');
    const boughtItems = items.filter(i => i.status === 'BOUGHT');

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            {/* Header Section */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary-50 to-transparent rounded-bl-full opacity-50 -mr-16 -mt-16" />

                <div className="relative z-10">
                    <Link
                        to="/dashboard"
                        className="inline-flex items-center gap-2 text-gray-500 hover:text-primary-600 transition-colors mb-6 font-medium"
                    >
                        <ChevronLeft className="w-5 h-5" />
                        Back to Dashboard
                    </Link>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-5">
                            <div className="w-16 h-16 rounded-2xl bg-primary-100 flex items-center justify-center shadow-inner">
                                <ShoppingCart className="w-8 h-8 text-primary-600" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-display font-bold text-gray-900">{group.name}</h1>
                                <div className="flex flex-wrap items-center gap-4 mt-2 text-sm font-medium">
                                    {/* Members List */}
                                    <div className="flex items-center gap-1.5 text-gray-500 bg-gray-50 px-3 py-1 rounded-full relative group cursor-help">
                                        <Users className="w-4 h-4" />
                                        <span>{group.members?.length || 0} members</span>

                                        {/* Tooltip for members */}
                                        <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 p-3 hidden group-hover:block z-20">
                                            <p className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">Group Members</p>
                                            <ul className="space-y-1">
                                                {group.members?.map((member, idx) => (
                                                    <li key={idx} className="flex items-center gap-2 text-gray-700">
                                                        <div className="w-5 h-5 rounded-full bg-primary-100 flex items-center justify-center text-[10px] font-bold text-primary-700">
                                                            {member.name?.charAt(0).toUpperCase()}
                                                        </div>
                                                        {member.name}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>

                                    {connected ? (
                                        <span className="flex items-center gap-1.5 text-green-600 bg-green-50 px-3 py-1 rounded-full">
                                            <Wifi className="w-4 h-4" />
                                            Connected
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1.5 text-red-600 bg-red-50 px-3 py-1 rounded-full">
                                            <WifiOff className="w-4 h-4" />
                                            Disconnected
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={copyInviteCode}
                                className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all font-medium text-gray-700 shadow-sm"
                            >
                                {copiedCode ? (
                                    <>
                                        <Check className="w-4 h-4 text-green-600" />
                                        <span className="text-green-600">Copied!</span>
                                    </>
                                ) : (
                                    <>
                                        <Share2 className="w-4 h-4" />
                                        <span>Invite</span>
                                    </>
                                )}
                            </button>

                            <button
                                onClick={notifyShopping}
                                className="flex items-center gap-2 px-5 py-2.5 bg-orange-500 text-white rounded-xl hover:bg-orange-600 hover:shadow-lg hover:shadow-orange-500/30 transition-all font-medium shadow-md"
                            >
                                <Bell className="w-4 h-4" />
                                I'm Shopping
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add Item Input */}
            <div className="sticky top-4 z-20">
                <form onSubmit={addItem} className="relative group">
                    <div className="absolute inset-0 bg-primary-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition-opacity" />
                    <div className="relative bg-white rounded-2xl shadow-lg flex items-center p-2 border border-gray-100">
                        <div className="pl-4 pr-2">
                            <Plus className="w-6 h-6 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            className="flex-1 bg-transparent border-none outline-none text-lg py-3 placeholder-gray-400 text-gray-900"
                            placeholder="What do you need to buy?"
                            value={newItem}
                            onChange={handleTyping}
                            autoFocus
                        />
                        <button
                            type="submit"
                            className="bg-primary-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-primary-700 transition-colors shadow-md"
                            disabled={!newItem.trim()}
                        >
                            Add Item
                        </button>
                    </div>
                </form>

                {/* Typing Indicator */}
                <AnimatePresence>
                    {typingUsers.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="absolute -bottom-8 left-4 text-sm text-gray-500 flex items-center gap-2 font-medium"
                        >
                            <div className="flex gap-1">
                                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                            {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Lists */}
            <div className="space-y-8">
                <AnimatePresence mode="popLayout">
                    {/* Pending Items */}
                    {pendingItems.length > 0 && (
                        <motion.div
                            layout
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="space-y-3"
                        >
                            <h2 className="text-lg font-bold text-gray-900 px-2">To Buy ({pendingItems.length})</h2>
                            {pendingItems.map((item) => (
                                <motion.div
                                    layout
                                    key={item.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="group bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-primary-100 transition-all flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-4 flex-1">
                                        <button
                                            onClick={() => toggleItem(item.id)}
                                            className="w-6 h-6 rounded-full border-2 border-gray-300 hover:border-primary-500 flex items-center justify-center transition-colors"
                                        >
                                            <div className="w-3 h-3 rounded-full bg-primary-500 opacity-0 transform scale-0 transition-all" />
                                        </button>
                                        <div className="flex flex-col">
                                            <span className="text-lg text-gray-900 font-medium">{item.name}</span>
                                            {item.addedByName && (
                                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                                    <User className="w-3 h-3" />
                                                    Added by {item.addedByName}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => deleteItem(item.id)}
                                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}

                    {/* Completed Items */}
                    {boughtItems.length > 0 && (
                        <motion.div
                            layout
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="space-y-3"
                        >
                            <h2 className="text-lg font-bold text-gray-500 px-2 mt-8">Completed ({boughtItems.length})</h2>
                            {boughtItems.map((item) => (
                                <motion.div
                                    layout
                                    key={item.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="group bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center justify-between opacity-75 hover:opacity-100 transition-all"
                                >
                                    <div className="flex items-center gap-4 flex-1">
                                        <button
                                            onClick={() => toggleItem(item.id)}
                                            className="w-6 h-6 rounded-full bg-primary-500 border-2 border-primary-500 flex items-center justify-center transition-colors"
                                        >
                                            <Check className="w-3 h-3 text-white" />
                                        </button>
                                        <div className="flex flex-col">
                                            <span className="text-lg text-gray-500 line-through decoration-gray-300">{item.name}</span>
                                            {item.addedByName && (
                                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                                    Added by {item.addedByName}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => deleteItem(item.id)}
                                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>

                {items.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-20"
                    >
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <ShoppingCart className="w-10 h-10 text-gray-300" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Your list is empty</h3>
                        <p className="text-gray-500">Add items above to get started!</p>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
