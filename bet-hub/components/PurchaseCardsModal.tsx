import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

interface PurchaseCardsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const PurchaseCardsModal: React.FC<PurchaseCardsModalProps> = ({ isOpen, onClose }) => {
    const { user, refreshUser } = useAuth();
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const COST_PER_CARD = 50;

    useEffect(() => {
        if (isOpen) {
            setQuantity(1);
            setError('');
            setSuccess('');
        }
    }, [isOpen]);

    if (!isOpen || !user) return null;

    const totalCost = quantity * COST_PER_CARD;
    const maxPossible = Math.floor(user.money / COST_PER_CARD);

    const handlePurchase = async () => {
        if (quantity < 1) {
            setError("Minimum 1 card required");
            return;
        }
        if (user.money < totalCost) {
            setError("Insufficient funds");
            return;
        }

        setLoading(true);
        setError('');

        try {
            console.log("PurchaseCardsModal: Attempting to purchase", quantity, "cards");
            const res = await api.purchasePvtCards(user.email, parseInt(quantity.toString()));
            if (res.error) {
                setError(res.error);
            } else {
                setSuccess(`Successfully purchased ${quantity} Private Card${quantity > 1 ? 's' : ''}!`);
                await refreshUser();
                setTimeout(() => {
                    onClose();
                }, 1500);
            }
        } catch (err) {
            setError("Purchase failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
            <div className="bg-[#0f0f13] border border-purple-500/30 rounded-2xl w-full max-w-sm overflow-hidden shadow-[0_0_50px_rgba(168,85,247,0.15)] animate-in zoom-in-95 duration-200 relative">

                {/* Header */}
                <div className="bg-purple-500/10 p-6 flex items-center gap-4 border-b border-purple-500/20">
                    <div className="bg-purple-500/20 p-3 rounded-xl">
                        <span className="material-symbols-outlined text-purple-400 !text-3xl">style</span>
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-white">Get Private Cards</h2>
                        <p className="text-xs text-purple-300">Host exclusive private betting markets</p>
                    </div>
                    <button onClick={onClose} className="ml-auto text-gray-500 hover:text-white transition-colors">
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">

                    {/* Current Status */}
                    <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                        <div className="flex flex-col">
                            <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Balance</span>
                            <span className="text-white font-bold flex items-center gap-1">
                                {user.money.toFixed(0)} <span className="material-symbols-outlined text-primary !text-[14px]">monetization_on</span>
                            </span>
                        </div>
                        <div className="h-8 w-px bg-white/10"></div>
                        <div className="flex flex-col items-end">
                            <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">You Have</span>
                            <span className="text-purple-400 font-bold">{user.pvt_cards} Cards</span>
                        </div>
                    </div>

                    {!success ? (
                        <>
                            {/* Controls */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <label className="text-sm font-medium text-gray-300">Quantity</label>
                                    <span className="text-xs text-gray-500">Max: {maxPossible}</span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="p-3 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors disabled:opacity-50"
                                        disabled={quantity <= 1}
                                    >
                                        <span className="material-symbols-outlined !text-[18px]">remove</span>
                                    </button>

                                    <div className="flex-1 relative">
                                        <input
                                            type="number"
                                            value={quantity}
                                            onChange={(e) => {
                                                const val = parseInt(e.target.value) || 0;
                                                setQuantity(Math.min(maxPossible, Math.max(1, val)));
                                            }}
                                            className="w-full bg-black/50 border border-white/10 rounded-lg py-3 px-4 text-center text-white font-bold focus:border-purple-500 outline-none transition-colors"
                                        />
                                    </div>

                                    <button
                                        onClick={() => setQuantity(Math.min(maxPossible, quantity + 1))}
                                        className="p-3 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors disabled:opacity-50"
                                        disabled={quantity >= maxPossible}
                                    >
                                        <span className="material-symbols-outlined !text-[18px]">add</span>
                                    </button>
                                </div>

                                {/* Cost Slider/Visual */}
                                <div className="relative pt-1">
                                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                                        <span>min</span>
                                        <span>max</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="1"
                                        max={maxPossible || 1}
                                        value={quantity}
                                        onChange={(e) => setQuantity(parseInt(e.target.value))}
                                        className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-purple-500"
                                    />
                                </div>
                            </div>

                            {/* Summary */}
                            <div className="bg-purple-500/5 border border-purple-500/10 rounded-xl p-4 flex items-center justify-between">
                                <span className="text-sm text-gray-300">Total Cost</span>
                                <div className="flex items-center gap-1">
                                    <span className="text-xl font-black text-white">{totalCost}</span>
                                    <span className="material-symbols-outlined text-primary">monetization_on</span>
                                </div>
                            </div>

                            {error && <div className="text-red-500 text-sm text-center font-medium bg-red-500/10 py-2 rounded-lg">{error}</div>}

                            <button
                                onClick={handlePurchase}
                                disabled={loading || totalCost > user.money || quantity < 1}
                                className="w-full py-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold shadow-[0_0_20px_rgba(147,51,234,0.3)] transition-all disabled:opacity-50 disabled:grayscale flex items-center justify-center gap-2"
                            >
                                {loading ? <span className="material-symbols-outlined animate-spin">progress_activity</span> : 'Purchase Cards'}
                            </button>
                        </>
                    ) : (
                        <div className="py-8 text-center space-y-4">
                            <div className="size-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="material-symbols-outlined !text-[32px]">check</span>
                            </div>
                            <h3 className="text-xl font-bold text-white">Purchase Successful!</h3>
                            <p className="text-gray-400 text-sm">You have added {quantity} Private Cards to your inventory.</p>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default PurchaseCardsModal;
