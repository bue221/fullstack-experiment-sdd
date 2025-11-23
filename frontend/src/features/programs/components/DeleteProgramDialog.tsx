"use client";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  CircularProgress,
} from "@mui/material";
import { Warning as WarningIcon } from "@mui/icons-material";

interface DeleteProgramDialogProps {
  open: boolean;
  programName: string;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteProgramDialog({
  open,
  programName,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteProgramDialogProps) {
  const handleConfirm = () => {
    onConfirm();
  };

  const handleClose = () => {
    if (!isDeleting) {
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      disableEscapeKeyDown={isDeleting}
      PaperProps={{
        sx: {
          m: { xs: 2, sm: 3 },
          width: { xs: "calc(100% - 32px)", sm: "auto" },
          maxWidth: { xs: "calc(100% - 32px)", sm: "500px" },
        },
      }}
    >
      <DialogTitle
        sx={{
          fontSize: { xs: "1.125rem", sm: "1.25rem" },
          pb: { xs: 1, sm: 2 },
          display: "flex",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <WarningIcon color="warning" />
        Confirmar eliminación
      </DialogTitle>

      <DialogContent sx={{ px: { xs: 2, sm: 3 } }}>
        <Box
          sx={{
            pt: { xs: 1, sm: 2 },
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
          }}
        >
          <Typography
            variant="body1"
            sx={{
              fontSize: { xs: "0.9375rem", sm: "1rem" },
              color: "text.primary",
            }}
          >
            ¿Estás seguro de que deseas eliminar el programa{" "}
            <Box
              component="span"
              sx={{
                fontWeight: 600,
                color: "primary.main",
              }}
            >
              "{programName}"
            </Box>
            ?
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontSize: { xs: "0.8125rem", sm: "0.875rem" },
              color: "text.secondary",
              mt: 1,
            }}
          >
            Esta acción no se puede deshacer. El programa y todos sus datos
            asociados serán eliminados permanentemente.
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          px: { xs: 2, sm: 3 },
          pb: { xs: 2, sm: 3 },
          flexDirection: { xs: "column-reverse", sm: "row" },
          gap: { xs: 1, sm: 0 },
        }}
      >
        <Button
          onClick={handleClose}
          disabled={isDeleting}
          color="inherit"
          fullWidth={false}
          sx={{
            width: { xs: "100%", sm: "auto" },
            order: { xs: 2, sm: 1 },
            textTransform: "none",
          }}
        >
          Cancelar
        </Button>
        <Button
          onClick={handleConfirm}
          disabled={isDeleting}
          variant="contained"
          color="error"
          startIcon={isDeleting ? <CircularProgress size={16} /> : null}
          fullWidth={false}
          sx={{
            width: { xs: "100%", sm: "auto" },
            order: { xs: 1, sm: 2 },
            textTransform: "none",
          }}
        >
          {isDeleting ? "Eliminando..." : "Eliminar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

