"use client";
import { useState } from "react";
import { Avatar, Box, ButtonBase, Divider, Menu, MenuItem, Typography } from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";

export interface UserInfo {
  name: string;
  email: string;
}

interface UserMenuProps {
  user: UserInfo;
  /** Called when "Sign out" is chosen. Without it the item is shown disabled. */
  onSignOut?: () => void;
}

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

export const UserMenu = ({ user, onSignOut }: UserMenuProps) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const open = Boolean(anchor);

  return (
    <>
      <ButtonBase
        onClick={(event) => setAnchor(event.currentTarget)}
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-1 rounded-full pr-1"
      >
        <Avatar
          sx={{
            width: 36,
            height: 36,
            fontSize: 14,
            fontWeight: 600,
            bgcolor: "primary.light",
            color: "primary.contrastText",
          }}
        >
          {initialsOf(user.name)}
        </Avatar>
        <KeyboardArrowDownIcon fontSize="small" className="text-gray-500" />
      </ButtonBase>

      <Menu
        anchorEl={anchor}
        open={open}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Box className="px-4 py-2 min-w-[200px]">
          <Typography variant="body2" fontWeight="600">
            {user.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {user.email}
          </Typography>
        </Box>
        <Divider />
        <MenuItem
          disabled={!onSignOut}
          onClick={() => {
            setAnchor(null);
            onSignOut?.();
          }}
        >
          Sign out
        </MenuItem>
      </Menu>
    </>
  );
};
