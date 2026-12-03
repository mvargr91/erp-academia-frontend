// Estado de cuenta de vacacionales de un alumno: lo que debe y lo pagado en cada inscripción y sus pagos.
// «Pagar» abre el pago de la inscripción (permiso «Pagar» de Inscripciones) y al volver regresa aquí.
import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  IconButton,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import PaymentsIcon from '@mui/icons-material/Payments';
import jwtAxios from '../../../../@crema/services/auth/jwt-auth';
import usePermisosOpcion from '../../../../shared/hooks/usePermisosOpcion';
import { useSedes } from '../../../../shared/sedes';
import { METODOS_PAGO, nombreDe, formatoMoneda } from '../../../../shared/constants/Academia';

const sombra = { boxShadow: '0px 0px 5px 2px rgb(0 0 0 / 8%)', height: '100%' };
const fecha = (iso) => (iso ? iso.split('-').reverse().join('/') : '—');

const Total = ({ titulo, valor, color, detalle }) => (
  <Card sx={sombra}>
    <CardContent>
      <Typography variant='body2' color='text.secondary'>
        {titulo}
      </Typography>
      <Typography variant='h3' sx={{ fontWeight: 'bold', color }}>
        {valor}
      </Typography>
      {detalle && (
        <Typography variant='caption' color='text.secondary'>
          {detalle}
        </Typography>
      )}
    </CardContent>
  </Card>
);

Total.propTypes = {
  titulo: PropTypes.string.isRequired,
  valor: PropTypes.string.isRequired,
  color: PropTypes.string,
  detalle: PropTypes.string,
};

const EstadoCuentaVacacional = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { variasSedes } = useSedes();
  const { permisos: permisosInscripciones } = usePermisosOpcion('/vacacionales-inscripciones');
  const puedePagar = (permisosInscripciones ?? []).indexOf('Pagar') >= 0;
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setDatos(null);
    jwtAxios
      .get(`vacacionales-alumnos/${id}/cuenta`)
      .then(({ data }) => setDatos(data))
      .catch(() => setError('No se pudo cargar el estado de cuenta del alumno.'));
  }, [id]);

  if (error) {
    return <Alert severity='error'>{error}</Alert>;
  }
  if (!datos) return <LinearProgress />;

  const { alumno, resumen, inscripciones, pagos } = datos;
  const volverAqui = `/vacacionales-alumnos/${alumno.id}/cuenta`;
  // El pago de la inscripción permite ver, registrar y quitar pagos; su botón «Volver» regresa aquí.
  const abrirPago = (inscripcionId) => navigate(`/vacacionales-inscripciones/${inscripcionId}/pago?volver=${encodeURIComponent(volverAqui)}`);

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3, flexWrap: 'wrap' }}>
        <Tooltip title='Volver'>
          <IconButton onClick={() => navigate('/vacacionales-alumnos')}>
            <ArrowBackIosIcon />
          </IconButton>
        </Tooltip>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant='h2' sx={{ fontWeight: 'bold' }}>
            Cuenta de vacacionales · {alumno.nombre}
          </Typography>
          <Typography color='text.secondary'>
            {[alumno.documento, alumno.telefono, alumno.correo].filter(Boolean).join(' · ') || 'Sin datos de contacto'}
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={2} sx={{ mb: 1 }}>
        <Grid item xs={12} sm={6}>
          <Total
            titulo='Debe hoy'
            valor={formatoMoneda(resumen.saldo_pendiente)}
            color={resumen.saldo_pendiente > 0 ? 'error.main' : 'text.primary'}
            detalle={resumen.saldo_pendiente > 0 ? 'Saldo de sus vacacionales' : 'Está al día'}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Total
            titulo='Ha pagado'
            valor={formatoMoneda(resumen.total_pagado)}
            detalle={resumen.ultimo_pago ? `Último pago: ${fecha(resumen.ultimo_pago)}` : 'Aún no registra pagos'}
          />
        </Grid>
      </Grid>

      <Card sx={{ ...sombra, height: 'auto', mt: 2 }}>
        <CardContent>
          <Typography variant='h5' sx={{ fontWeight: 'bold', mb: 2 }}>
            Vacacionales
          </Typography>
          {inscripciones.length === 0 ? (
            <Typography color='text.secondary'>No está inscrito en ningún vacacional.</Typography>
          ) : (
            <TableContainer>
              <Table size='small'>
                <TableHead>
                  <TableRow>
                    <TableCell>Vacacional</TableCell>
                    {variasSedes && <TableCell>Sede</TableCell>}
                    <TableCell>Inscripción</TableCell>
                    <TableCell align='right'>Valor</TableCell>
                    <TableCell align='right'>Pagado</TableCell>
                    <TableCell align='right'>Debe</TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {inscripciones.map((i) => (
                    <TableRow key={i.id} hover>
                      <TableCell>
                        {i.curso}
                        {!i.estado && <Chip size='small' color='warning' label='Anulada' sx={{ ml: 1 }} />}
                        {i.fechas_texto && (
                          <Typography component='span' variant='caption' color='text.secondary' sx={{ display: 'block' }}>
                            Clases: {i.fechas_texto}
                          </Typography>
                        )}
                      </TableCell>
                      {variasSedes && <TableCell>{i.sede}</TableCell>}
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{fecha(i.fecha_inscripcion)}</TableCell>
                      <TableCell align='right'>{formatoMoneda(i.valor)}</TableCell>
                      <TableCell align='right'>{formatoMoneda(i.pagado)}</TableCell>
                      <TableCell align='right' sx={{ fontWeight: 'bold', color: i.saldo > 0 ? 'error.main' : 'text.primary' }}>
                        {formatoMoneda(i.saldo)}
                      </TableCell>
                      <TableCell align='right' sx={{ whiteSpace: 'nowrap' }}>
                        {puedePagar && (
                          <Button
                            size='small'
                            variant={i.saldo > 0 ? 'outlined' : 'text'}
                            startIcon={<PaymentsIcon />}
                            onClick={() => abrirPago(i.id)}
                          >
                            {i.saldo > 0 ? 'Pagar' : 'Ver pagos'}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      <Card sx={{ ...sombra, height: 'auto', mt: 2 }}>
        <CardContent>
          <Typography variant='h5' sx={{ fontWeight: 'bold', mb: 2 }}>
            Pagos registrados
          </Typography>
          {pagos.length === 0 ? (
            <Typography color='text.secondary'>Aún no registra pagos.</Typography>
          ) : (
            <TableContainer>
              <Table size='small'>
                <TableHead>
                  <TableRow>
                    <TableCell>Fecha</TableCell>
                    <TableCell>Vacacional</TableCell>
                    <TableCell>Método</TableCell>
                    <TableCell>Referencia</TableCell>
                    <TableCell align='right'>Valor</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pagos.map((p) => (
                    <TableRow key={p.id} hover>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{fecha(p.fecha_pago)}</TableCell>
                      <TableCell>{p.curso}</TableCell>
                      <TableCell>{nombreDe(METODOS_PAGO, p.metodo_pago)}</TableCell>
                      <TableCell>{p.referencia}</TableCell>
                      <TableCell align='right'>{formatoMoneda(p.monto)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell colSpan={4} align='right' sx={{ fontWeight: 'bold' }}>
                      Total pagado
                    </TableCell>
                    <TableCell align='right' sx={{ fontWeight: 'bold' }}>
                      {formatoMoneda(resumen.total_pagado)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default EstadoCuentaVacacional;
