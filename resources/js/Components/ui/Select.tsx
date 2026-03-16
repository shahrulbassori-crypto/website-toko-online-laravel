import React from 'react';
import ReactSelect, { Props as ReactSelectProps, StylesConfig } from 'react-select';

interface Option {
    value: string;
    label: string;
}

interface SelectProps extends Omit<ReactSelectProps<Option, false>, 'options' | 'value' | 'onChange'> {
    options: Option[];
    value?: string;
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
}

export const Select: React.FC<SelectProps> = ({
    options,
    value,
    onChange,
    placeholder = 'Pilih...',
    disabled = false,
    className = '',
    ...props
}) => {
    const selectedOption = options.find((opt) => opt.value === value) || null;

    const customStyles: StylesConfig<Option, false> = {
        control: (base, state) => ({
            ...base,
            borderColor: state.isFocused ? '#6D9886' : '#D4D4D4',
            boxShadow: state.isFocused ? '0 0 0 2px rgba(109, 152, 134, 0.2)' : 'none',
            '&:hover': {
                borderColor: '#6D9886',
            },
            minHeight: '42px',
            cursor: disabled ? 'not-allowed' : 'pointer',
            backgroundColor: disabled ? '#F5F5F5' : 'white',
        }),
        option: (base, state) => ({
            ...base,
            backgroundColor: state.isSelected
                ? '#6D9886'
                : state.isFocused
                    ? '#E8F0EE'
                    : 'white',
            color: state.isSelected ? 'white' : '#3E4040',
            cursor: 'pointer',
            '&:active': {
                backgroundColor: '#6D9886',
            },
        }),
        placeholder: (base) => ({
            ...base,
            color: '#9CA3AF',
        }),
        singleValue: (base) => ({
            ...base,
            color: '#3E4040',
        }),
        menu: (base) => ({
            ...base,
            zIndex: 100,
        }),
    };

    return (
        <ReactSelect<Option, false>
            className={className}
            options={options}
            value={selectedOption}
            onChange={(option) => onChange(option?.value || '')}
            placeholder={placeholder}
            isDisabled={disabled}
            styles={customStyles}
            theme={(theme) => ({
                ...theme,
                colors: {
                    ...theme.colors,
                    primary: '#6D9886',
                    primary75: '#8AAFA0',
                    primary50: '#B8CEC5',
                    primary25: '#E8F0EE',
                },
            })}
            {...props}
        />
    );
};
