import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { X, CheckCircle, XCircle, Loader2, ShoppingBag } from "lucide-react";
import toast from "react-hot-toast";
import { clearCart } from "../app/slices/cartSlice";

const BuyAllModal = ({ isOpen, onClose }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [purchaseStatus, setPurchaseStatus] = useState(null);

  const items = useSelector((state) => state.cart.cart);
  const dispatch = useDispatch();

  const totalPrice = items.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  const handleConfirmPurchase = async () => {
    setIsProcessing(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SERVER_URL}/api/cart/buy-all`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        },
      );

      const data = await response.json();

      if (data.success) {
        setPurchaseStatus("success");
        toast.success(data.message);

        dispatch(clearCart());

        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setPurchaseStatus("error");
        toast.error(data.message);
      }
    } catch (error) {
      setPurchaseStatus("error");
      toast.error("Network error. Please try again.");
      console.error("Purchase error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative animate-fadeIn">
       {/* Close button of the window */}
        <button
          onClick={onClose}
          disabled={isProcessing}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
        >
          <X size={24} />
        </button>

        {/* Modal content window */}
        {purchaseStatus === null && (
          <>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <ShoppingBag className="text-green-600" size={24} />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">
                Confirm Purchase
              </h2>
            </div>

            <div className="mb-6">
              <p className="text-gray-600 mb-4">
                You are about to purchase all items in your cart:
              </p>

              <div className="bg-gray-50 rounded-lg p-4 mb-4 max-h-48 overflow-y-auto">
                {items.map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center text-sm py-2 border-b border-gray-200 last:border-0"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-gray-800 truncate">
                        {item.title}
                      </p>
                      <p className="text-gray-500 text-xs">
                        Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold text-gray-800 ml-2">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-lg p-4 border-2 border-green-200">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-800">
                    Total Amount:
                  </span>
                  <span className="text-2xl font-bold text-green-600">
                    ${totalPrice.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* 2 Buttons */}
            <div className="flex gap-3">
              <button
                onClick={onClose}
                disabled={isProcessing}
                className="flex-1 px-4 py-3 rounded-lg font-semibold border-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                No, Cancel
              </button>
              <button
                onClick={handleConfirmPurchase}
                disabled={isProcessing}
                className="flex-1 px-4 py-3 rounded-lg font-semibold bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Yes, Buy All"
                )}
              </button>
            </div>
          </>
        )}

        {/* When Success */}
        {purchaseStatus === "success" && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={40} className="text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              Purchase Successful!
            </h3>
            <p className="text-gray-600">
              Your order has been confirmed. Thank you!
            </p>
          </div>
        )}

        {/* When Failed */}
        {purchaseStatus === "error" && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle size={40} className="text-red-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              Purchase Failed
            </h3>
            <p className="text-gray-600 mb-4">
              Something went wrong. Please try again.
            </p>
            <button
              onClick={() => setPurchaseStatus(null)}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BuyAllModal;
