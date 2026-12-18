import { useDebouncedCallback } from '@mantine/hooks';
import React, { startTransition } from 'react';

type UseDebouncedInputProps<V = string> = {
    value: V;
    onChange?: (value: V) => void;
    delay: number;
};

export const useDebouncedInput = <V = string>({ value: searchValue, onChange: onChangeFn, delay }: UseDebouncedInputProps<V>) => {
    const [ value, setValue ] = React.useState(searchValue);
    const debouncedChange = useDebouncedCallback((value: V) => {
        startTransition(() => onChangeFn?.(value));
    }, delay);

    React.useEffect(() => {
        if (value !== searchValue)
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setValue(searchValue);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ searchValue ])

    const onChange = (value: V) => {
        setValue(value);
        debouncedChange(value)
    };

    return {
        value,
        setValue,
        onChange,
    };
};
