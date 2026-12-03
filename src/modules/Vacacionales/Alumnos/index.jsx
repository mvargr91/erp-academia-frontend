// Alumnos de vacacionales: son los alumnos de la academia; aquí se ven los que toman vacacionales o no
// tienen cursos regulares. Al buscar por nombre aparecen todos los de la academia.
import React from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import AppCrudTable, { auditCells } from '../../../shared/components/AppCrudTable';
import usePermisosOpcion from '../../../shared/hooks/usePermisosOpcion';
import { accionesEnPagina } from '../../../shared/components/PaginaCrud';
import useCrudModulo from '../../../shared/hooks/useCrudModulo';
import { onGetColeccion, onDelete } from '../../../@crema/redux/features/vacacionales/vacacionalAlumnosSlice';
import { valorActivo, colorActivo } from '../../../shared/constants/Academia';

const texto = { typeHead: 'string', value: (v) => v, align: 'left', ordenable: false };

const cells = [
  { id: 'nombre', label: 'Alumno', ...texto, mostrarInicio: true },
  { id: 'documento', label: 'Documento', ...texto, mostrarInicio: false },
  { id: 'fecha_nacimiento', label: 'Nacimiento', ...texto, mostrarInicio: false },
  { id: 'telefono', label: 'Teléfono', ...texto, mostrarInicio: false },
  { id: 'correo', label: 'Correo', ...texto, mostrarInicio: false },
  { id: 'acudiente_nombre', label: 'Acudiente', ...texto, mostrarInicio: true },
  { id: 'acudiente_telefono', label: 'Tel. acudiente', ...texto, mostrarInicio: false },
  { id: 'inscripciones', label: 'Vacacionales tomados', ...texto, typeHead: 'numeric', align: 'right', mostrarInicio: true },
  { id: 'ultimo_vacacional', label: 'Último vacacional', ...texto, mostrarInicio: true },
  { id: 'estado', label: 'Estado', ...texto, value: valorActivo, cellColor: colorActivo, mostrarInicio: false },
  ...auditCells,
];

const filtrosConfig = [{ name: 'nombre', label: 'Nombre o apellido', type: 'text' }];

const VacacionalAlumnos = ({ route }) => {
  const { titulo, urlAyuda, permisos } = usePermisosOpcion(route.path);
  const { refreshKey } = useCrudModulo();
  const navigate = useNavigate();

  return (
    <AppCrudTable
      stateKey='vacacionalAlumnos'
      onGetColeccion={onGetColeccion}
      onDelete={onDelete}
      cells={cells}
      filtrosConfig={filtrosConfig}
      titulo={titulo}
      subtitulo='Alumnos que toman vacacionales o no tienen cursos regulares. Son los mismos de Alumnos: buscando por nombre aparecen todos los de la academia.'
      urlAyuda={urlAyuda}
      permisos={permisos}
      entidadNombre='Alumno'
      refreshKey={refreshKey}
      defaultOrderBy=''
      {...accionesEnPagina(navigate, route.path)}
      accionesExtra={[
        {
          titulo: 'Cuenta y pagos de vacacionales',
          icono: AccountBalanceWalletIcon,
          onClick: (row) => navigate(`${route.path}/${row.id}/cuenta`),
        },
        {
          titulo: 'Inscribir a un vacacional',
          icono: HowToRegIcon,
          color: 'green',
          permiso: 'Inscribir',
          onClick: (row) => navigate(`/vacacionales-inscripciones/crear?alumno=${row.id}&volver=${route.path}`),
        },
      ]}
    />
  );
};

VacacionalAlumnos.propTypes = {
  route: PropTypes.shape({ path: PropTypes.string.isRequired }).isRequired,
};

export default VacacionalAlumnos;
