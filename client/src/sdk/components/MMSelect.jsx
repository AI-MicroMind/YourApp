import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import './MMSelect.css';

/**
 * MMSelect - Custom Dropdown
 *
 * @param {string} value - Current value
 * @param {function} onChange - Handle change (value)
 * @param {Array} options - [{ value: 'a', label: 'Option A' }]
 * @param {string} placeholder - Default text (pass a t() value)
 * @param {Component} icon - Optional leading icon component (e.g. lucide-react)
 * @param {Object} style - Inline style for the container (width overrides etc.)
 */
const MMSelect = ({
    value,
    onChange,
    options = [],
    placeholder = 'Select...',
    icon: Icon = null,
    className = '',
    style
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    const selectedOption = options.find(opt => opt.value === value);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (optionValue) => {
        onChange(optionValue);
        setIsOpen(false);
    };

    return (
        <div
            className={`mm-select-container ${className} ${isOpen ? 'is-open' : ''}`}
            ref={containerRef}
            style={style}
        >
            <div
                className="mm-select-trigger"
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className="mm-select-lead">
                    {Icon && <Icon size={16} className="mm-select-lead-icon" />}
                    <span className={`mm-select-value ${!selectedOption ? 'placeholder' : ''}`}>
                        {selectedOption ? selectedOption.label : placeholder}
                    </span>
                </span>
                <ChevronDown size={16} className="mm-select-icon" />
            </div>

            {isOpen && (
                <div className="mm-select-dropdown">
                    {options.map((option) => (
                        <div
                            key={option.value}
                            className={`mm-select-option ${option.value === value ? 'selected' : ''}`}
                            onClick={() => handleSelect(option.value)}
                        >
                            {option.label}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MMSelect;
