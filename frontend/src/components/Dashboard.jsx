import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Plus, Users, ShoppingCart, Copy, Check, ArrowRight, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
    const [groups, setGroups] = useState([]);
    const [newGroupName, setNewGroupName] = useState('');
    const [joinCode, setJoinCode] = useState('');
    const [copiedCode, setCopiedCode] = useState(null);
    const { user } = useAuth();

    useEffect(() => {
        fetchGroups();
    }, []);

    const fetchGroups = async () => {
        try {
            const res = await axios.get('http://localhost:8080/api/groups');
            setGroups(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const createGroup = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8080/api/groups', { name: newGroupName });
            setNewGroupName('');
            fetchGroups();
        } catch (err) {
            console.error(err);
        }
    };

    const joinGroup = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`http://localhost:8080/api/groups/join?code=${joinCode}`);
            setJoinCode('');
            fetchGroups();
        } catch (err) {
            alert('Invalid code');
        }
    };

    const copyInviteCode = (code) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        setTimeout(() => setCopiedCode(null), 2000);
    };

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { y: 20, opacity: 0 },
        show: { y: 0, opacity: 1 }
    };

    return (
        <div className="space-y-8">
            {/* Welcome Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-display font-bold text-gray-900">
                        Good Morning, {user?.username || 'User'}!
                    </h1>
                    <p className="text-gray-500 mt-1">Here's what's happening with your grocery lists.</p>
                </div>
                <div className="flex gap-3">
                    <button className="btn-secondary flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-yellow-500" />
                        <span>Premium Plan</span>
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Total Groups', value: groups.length, icon: ShoppingCart, color: 'bg-blue-500' },
                    { label: 'Total Members', value: groups.reduce((acc, g) => acc + (g.members?.length || 0), 0), icon: Users, color: 'bg-purple-500' },
                    { label: 'Active Lists', value: groups.length, icon: Check, color: 'bg-green-500' },
                ].map((stat, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4"
                    >
                        <div className={`w-12 h-12 rounded-xl ${stat.color} bg-opacity-10 flex items-center justify-center`}>
                            <stat.icon className={`w-6 h-6 ${stat.color.replace('bg-', 'text-')}`} />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                            <p className="text-sm text-gray-500">{stat.label}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content - Groups List */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-900">Your Groups</h2>
                    </div>

                    {groups.length === 0 ? (
                        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 border-dashed">
                            <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <ShoppingCart className="w-8 h-8 text-primary-500" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">No Groups Yet</h3>
                            <p className="text-gray-500 mb-6">Create your first group to start shopping together.</p>
                        </div>
                    ) : (
                        <motion.div
                            variants={container}
                            initial="hidden"
                            animate="show"
                            className="grid grid-cols-1 md:grid-cols-2 gap-4"
                        >
                            {groups.map((group) => (
                                <motion.div key={group.id} variants={item}>
                                    <Link to={`/group/${group.id}`}>
                                        <div className="group bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-primary-200 transition-all duration-300 cursor-pointer relative overflow-hidden">
                                            <div className="absolute top-0 right-0 w-24 h-24 bg-primary-50 rounded-bl-full -mr-4 -mt-4 opacity-50 group-hover:scale-110 transition-transform"></div>

                                            <div className="relative z-10">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center text-primary-600">
                                                        <ShoppingCart className="w-6 h-6" />
                                                    </div>
                                                    <button
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            copyInviteCode(group.inviteCode);
                                                        }}
                                                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-primary-600"
                                                        title="Copy Invite Code"
                                                    >
                                                        {copiedCode === group.inviteCode ? (
                                                            <Check className="w-4 h-4 text-green-600" />
                                                        ) : (
                                                            <Copy className="w-4 h-4" />
                                                        )}
                                                    </button>
                                                </div>

                                                <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-primary-600 transition-colors">
                                                    {group.name}
                                                </h3>
                                                <p className="text-sm text-gray-500 mb-4 flex items-center gap-2">
                                                    <Users className="w-4 h-4" />
                                                    {group.members?.length || 0} members
                                                </p>

                                                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
                                                    <span className="text-xs font-medium px-2 py-1 bg-gray-100 rounded-lg text-gray-600">
                                                        Code: {group.inviteCode}
                                                    </span>
                                                    <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </div>

                {/* Sidebar - Actions */}
                <div className="space-y-6">
                    {/* Create Group Card */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600">
                                <Plus className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900">Create Group</h3>
                                <p className="text-xs text-gray-500">Start a new list</p>
                            </div>
                        </div>
                        <form onSubmit={createGroup} className="space-y-4">
                            <input
                                type="text"
                                placeholder="Group Name"
                                className="input-field"
                                value={newGroupName}
                                onChange={e => setNewGroupName(e.target.value)}
                                required
                            />
                            <button type="submit" className="btn-primary w-full">
                                Create Group
                            </button>
                        </form>
                    </div>

                    {/* Join Group Card */}
                    <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-2xl shadow-lg text-white">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white">
                                <Users className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-bold text-white">Join Group</h3>
                                <p className="text-xs text-gray-400">Enter invite code</p>
                            </div>
                        </div>
                        <form onSubmit={joinGroup} className="space-y-4">
                            <input
                                type="text"
                                placeholder="Invite Code"
                                className="w-full px-4 py-3 rounded-xl border border-gray-700 bg-gray-800 text-white placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                                value={joinCode}
                                onChange={e => setJoinCode(e.target.value)}
                                required
                            />
                            <button
                                type="submit"
                                className="w-full bg-white text-gray-900 px-6 py-3 rounded-xl font-medium shadow-lg hover:bg-gray-50 transition-all duration-300"
                            >
                                Join Group
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
