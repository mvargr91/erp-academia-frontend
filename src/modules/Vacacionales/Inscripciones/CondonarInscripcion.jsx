// Diálogo para condonar lo que falta por pagar de una inscripción a un vacacional (permiso «Condonar»
// de Inscripciones). El saldo queda en 0 sin registrar un pago; se puede deshacer.
import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from '@mui/material';
import jwtAxios from '../../../@crema/services/auth/jwt-auth';
import { formatoMoneda } from '../../../shared/constants/Academia';

const CondonarInscripcion = ({ inscripcion, onCerrar, onHecho, onError }) => {
  const [motivo, setMotivo] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => setMotivo(''), [inscripcion]);

  const confirmar = () => {
    setEnviando(true);
    jwtAxios
      .post(`vacacionales-inscripciones/${inscripcion.id}/condonaciones`, { motivo: motivo.trim() })
      .then(({ data }) => onHecho(data))
      .catch((e) => onError(e?.response?.data?.mensajes?.[0] ?? 'No se pudo condonar la deuda.'))
      .finally(() => setEnviando(false));
  };

  return (
    <Dialog open={Boolean(inscripcion)} onClose={() => !enviando && onCerrar()} maxWidth='xs' fullWidth>
      <DialogTitle>Condonar deuda</DialogTitle>
      <DialogContent>
        <Typography sx={{ mb: 2 }}>
          Se condonan <strong>{formatoMoneda(inscripcion?.saldo ?? 0)}</strong> de {inscripcion?.curso}. El saldo queda en 0 y no se
          registra ningún pago. Para una rebaja, edita el valor de la inscripción.
        </Typography>
        <TextField
          autoFocus
          fullWidth
          multiline
          minRows={2}
          label='Motivo'
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          inputProps={{ maxLength: 255 }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onCerrar} disabled={enviando}>
          Cancelar
        </Button>
        <Button color='warning' variant='contained' onClick={confirmar} disabled={enviando || !motivo.trim()}>
          Condonar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

CondonarInscripcion.propTypes = {
  // { id, curso, saldo } de la inscripción que se condona; null = cerrado.
  inscripcion: PropTypes.shape({ id: PropTypes.number, curso: PropTypes.string, saldo: PropTypes.number }),
  onCerrar: PropTypes.func.isRequired,
  // Recibe la respuesta del backend: { mensajes, datos } (datos = detalle de la inscripción).
  onHecho: PropTypes.func.isRequired,
  onError: PropTypes.func.isRequired,
};

export default CondonarInscripcion;
