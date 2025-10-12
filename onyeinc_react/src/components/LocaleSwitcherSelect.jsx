"use client";

import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faLanguage,
  faChevronDown,
  faCheck,
} from "@fortawesome/free-solid-svg-icons";
import { motion, AnimatePresence } from "framer-motion";
import { setUserLocale } from "../service/locale";

export default function LocaleSwitcherSelect({ defaultValue, label }) {
  const [isOpen, setIsOpen] = useState(false);

  // Define your language options
  const items = [
    { value: "en", label: "English" },
    { value: "fr", label: "Français" },
  ];

  function onChange(value) {
    setUserLocale(value);
    setIsOpen(false);
  }

  function toggleDropdown() {
    setIsOpen(!isOpen);
  }

  const currentLabel =
    items.find((item) => item.value === defaultValue)?.label || "Select";

  return (
    <div className="relative inline-block text-left">
      {/* Dropdown button */}
      <button
        aria-label={label}
        onClick={toggleDropdown}
        className="flex items-center justify-between gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400 transition"
      >
        <FontAwesomeIcon icon={faLanguage} className="text-slate-500" />
        <span>{currentLabel}</span>
        <FontAwesomeIcon
          icon={faChevronDown}
          className={`h-3 w-3 transition-transform ${
            isOpen ? "rotate-180" : "rotate-0"
          }`}
        />
      </button>

      {/* Dropdown menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-44 origin-top-right rounded-xl border border-slate-200 bg-white shadow-lg ring-1 ring-black/5 z-20"
          >
            <div className="py-1">
              {items.map((item) => (
                <button
                  key={item.value}
                  onClick={() => onChange(item.value)}
                  className={`flex w-full items-center gap-2 px-4 py-2 text-sm transition ${
                    item.value === defaultValue
                      ? "bg-slate-100 text-slate-900 font-semibold"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {item.value === defaultValue && (
                    <FontAwesomeIcon
                      icon={faCheck}
                      className="h-4 w-4 text-slate-500"
                    />
                  )}
                  {item.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
