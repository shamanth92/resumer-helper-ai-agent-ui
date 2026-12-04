"use client"
import { Box, Typography } from "@mui/material"
import AssistantIcon from '@mui/icons-material/Assistant';
import { UserMenu, type UserInfo } from "./userMenu";

// Placeholder until sign-in exists: replace with the signed-in user and pass onSignOut
const PLACEHOLDER_USER: UserInfo = { name: "Jane Doe", email: "jane.doe@example.com" };

export const Header = () => {
    return (
        <Box className="w-full h-20 bg-white text-gray-900 border-b border-gray-200 flex items-center justify-between px-6">
            <Box className="flex items-center gap-2">
                <AssistantIcon fontSize="large" className="text-blue-600" />
                <Box className="flex items-center">
                    <Typography fontSize={24} fontWeight="bold">Resume</Typography>
                    <Typography className="text-blue-600" fontSize={24} fontWeight="bold">AI</Typography>
                </Box>
            </Box>

            <UserMenu user={PLACEHOLDER_USER} />
        </Box>
    )
}
