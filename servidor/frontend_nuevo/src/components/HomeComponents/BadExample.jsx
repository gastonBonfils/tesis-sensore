import React from 'react';
import { Box } from '@mui/material';
import FanIcon from '@mui/icons-material/AcUnit'; // Using AcUnit as a fan-like icon

const SensorPicker = () => {
    return (
        <Box
            sx={{
                width: 100,
                height: 100,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #ccc',
                borderRadius: 2,
                backgroundColor: '#f5f5f5',
            }}
        >
            <FanIcon fontSize="large" />
        </Box>
    );
};

export default SensorPicker;