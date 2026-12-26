import React, { useEffect, useState } from "react";
import { toJpeg } from "html-to-image";
import jsPDF from "jspdf";
import QRCode from "qrcode";
import { configured, supabase } from "./supabase";

const ADMIN = "klarethsolarte@gmail.com";
const LOGO = "/adeco-energia.jpg.jpg";
const TOTAL_MINERS = 1280;
const TOTAL_CONTAINER_MINERS = 300;
const PHOTO_BUCKET = "profile-photos";
const MAX_PHOTO_SIZE = 3 * 1024 * 1024;

const translations = {
  "pt-BR": {
    "login": "Entrar com Google",
    "or": "OU",
    "email": "E-mail",
    "password": "Senha",
    "show": "Mostrar",
    "hide": "Ocultar",
    "loginEmail": "Entrar com e-mail e senha",
    "forgotPassword": "Esqueceu sua senha?",
    "googleRegistration": "O cadastro inicial dos usuários é realizado pelo Google. Após acessar, você poderá definir uma senha em Meu perfil.",
    "emailPlaceholder": "Digite seu e-mail",
    "passwordPlaceholder": "Digite sua senha",
    "wait": "Aguarde...",
    "entering": "Entrando...",
    "loadingProfile": "Carregando perfil...",
    "newPassword": "Nova senha",
    "confirmPassword": "Confirmar senha",
    "updatePassword": "Atualizar senha",
    "savePassword": "Salvar senha",
    "updating": "Atualizando...",
    "mandatoryPassword": "É necessário definir uma nova senha para continuar.",
    "temporaryPasswordInfo": "O administrador definiu uma senha temporária. Crie sua própria senha para continuar.",
    "passwordContinue": "Defina uma senha com pelo menos 8 caracteres.",
    "logout": "Sair",
    "blocked": "Acesso bloqueado",
    "pendingStatus": "Cadastro pendente",
    "waiting": "Aguarde a aprovação do administrador.",
    "contactAdmin": "Entre em contato com o administrador.",
    "home": "Início",
    "history": "Histórico geral",
    "admin": "Administração de usuários",
    "profile": "Meu perfil",
    "title": "Relatório diário operacional",
    "date": "Data operacional",
    "shift": "Turno de trabalho",
    "operator": "Operador(es)",
    "rest": "Folga / descanso",
    "restPerson": "Nome da pessoa",
    "hash": "Hashrate (PH/s)",
    "online": "Mineradoras em operação (Un.)",
    "offline": "Mineradoras offline (Un.)",
    "availability": "Disponibilidade (%)",
    "power": "Potência consumida pela planta (MW)",
    "month": "Consumo mensal (kWh)",
    "generators": "Geradores em operação",
    "events": "Ocorrências",
    "maintenance": "Manutenção realizada",
    "pending": "Pendências para o próximo turno",
    "guidance": "Orientações da supervisão",
    "save": "Salvar relatório",
    "cancelEdit": "Cancelar edição",
    "selectShift": "Selecione o turno",
    "select": "Selecionar",
    "shiftA": "Turno A — 07:00 às 15:20",
    "shiftB": "Turno B — 15:20 às 23:20",
    "shiftC": "Turno C — 23:20 às 07:00",
    "noRest": "Sem descanso",
    "dayOff": "Folga",
    "medicalLeave": "Atestado",
    "timeBank": "Banco de horas",
    "vacation": "Férias",
    "absence": "Falta",
    "noReports": "Nenhum relatório encontrado.",
    "edit": "Editar",
    "delete": "Excluir",
    "shareReport": "Compartilhar relatório",
    "scanQR": "Ler código QR",
    "shareWhatsApp": "Compartilhar no WhatsApp",
    "close": "Fechar",
    "operationalInfo": "INFORMAÇÕES OPERACIONAIS",
    "shiftDetails": "DETALHES DO TURNO",
    "workShift": "TURNO DE TRABALHO",
    "operators": "OPERADORES",
    "restLabel": "DESCANSO",
    "availabilityLabel": "DISPONIBILIDADE (%)",
    "onlineLabel": "MINERADORAS ONLINE",
    "offlineLabel": "MINERADORAS OFFLINE",
    "powerLabel": "POTÊNCIA CONSUMIDA PELA PLANTA (MW)",
    "monthLabel": "CONSUMO MENSAL (kWh)",
    "generatorsLabel": "GERADORES EM OPERAÇÃO",
    "incidentsLabel": "OCORRÊNCIAS",
    "maintenanceLabel": "MANUTENÇÃO REALIZADA",
    "pendingLabel": "PENDÊNCIAS DO PRÓXIMO TURNO",
    "guidanceLabel": "ORIENTAÇÕES DA SUPERVISÃO",
    "reportSubtitle": "RELATÓRIO DIÁRIO OPERACIONAL",
    "dateLabel": "DATA",
    "shiftLabel": "TURNO",
    "noRestLabel": "Sem descanso",
    "mainAdmin": "Administrador principal",
    "accountLimit": "Limite planejado: 1 administrador + 9 operadores.",
    "approve": "Aprovar",
    "block": "Bloquear",
    "assignTempPassword": "Definir senha temporária",
    "tempPasswordLabel": "Senha temporária",
    "tempPasswordPlaceholder": "Digite a senha temporária",
    "confirmTempPassword": "Confirmar senha temporária",
    "assigning": "Atribuindo...",
    "cancel": "Cancelar",
    "tempPasswordInfo": "A senha temporária será solicitada ao operador no próximo acesso.",
    "passwordChangePending": "Alteração de senha pendente",
    "accountStatus": "Status da conta",
    "accountType": "Tipo de conta",
    "changePhoto": "Alterar foto",
    "uploadingPhoto": "Enviando foto...",
    "profileName": "Nome do perfil",
    "namePlaceholder": "Digite seu nome",
    "currentEmail": "E-mail atual",
    "saveChanges": "Salvar alterações",
    "saving": "Salvando...",
    "changeEmail": "Alterar e-mail",
    "emailVerificationInfo": "Será enviado um e-mail de confirmação para concluir a alteração.",
    "newEmail": "Novo e-mail",
    "newEmailPlaceholder": "Digite o novo e-mail",
    "send": "Enviar",
    "requestEmailChange": "Solicitar alteração de e-mail",
    "passwordSection": "Senha",
    "passwordInfo": "Você pode definir ou alterar sua senha de acesso.",
    "minPassword": "Mínimo de 8 caracteres",
    "repeatPassword": "Repita a senha",
    "updatePasswordButton": "Atualizar senha",
    "accountInfo": "Informações da conta",
    "lastAccess": "Último acesso",
    "unavailable": "Não disponível",
    "currentStatus": "Status atual",
    "filterDate": "Filtrar por data",
    "filterShift": "Filtrar por turno",
    "filterOperator": "Buscar operador",
    "allShifts": "Todos os turnos",
    "allDates": "Todas as datas",
    "clearFilters": "Limpar filtros",
    "results": "Relatórios encontrados",
    "dashboard": "Indicadores operacionais",
    "latestReport": "Dados do relatório mais recente",
    "noDashboardData": "Ainda não há relatórios para mostrar os indicadores.",
    "minersOnline": "Mineradoras online",
    "minersOffline": "Mineradoras offline",
    "activeGenerators": "Geradores ativos",
    "electricity": "Potência consumida pela planta",
    "enterEmailPassword": "Informe seu e-mail e senha.",
    "enterAccountEmail": "Informe o e-mail da sua conta.",
    "invalidEmail": "E-mail inválido.",
    "passwordMin": "A senha deve ter pelo menos 8 caracteres.",
    "passwordMaxBytes": "A senha não pode ultrapassar 72 bytes.",
    "passwordMismatch": "As senhas não coincidem.",
    "passwordUpdated": "Senha atualizada com sucesso.",
    "emailSent": "Se a conta existir, você receberá um link de recuperação.",
    "emailChangeSent": "Enviamos um e-mail para confirmar a alteração.",
    "photoInvalid": "Selecione um arquivo de imagem válido.",
    "photoTooLarge": "A foto deve ter no máximo 3 MB.",
    "loginRequired": "É necessário entrar na conta.",
    "photoUpdated": "Foto atualizada.",
    "nameRequired": "Informe seu nome.",
    "profileUpdated": "Perfil atualizado.",
    "selectWorkShift": "Selecione o turno de trabalho.",
    "selectOperationalDate": "Informe a data operacional.",
    "minersLimit": "O total de mineradoras online e offline não pode ultrapassar 1280.",
    "minersNegative": "A quantidade de mineradoras não pode ser negativa.",
    "generatorsLimit": "O número de geradores deve estar entre 0 e 3.",
    "restPersonRequired": "Informe o nome da pessoa relacionada ao descanso/ausência.",
    "reportSaved": "Relatório salvo com sucesso.",
    "noEditPermission": "Você não tem permissão para editar este relatório.",
    "noDeletePermission": "Você não tem permissão para excluir este relatório.",
    "noPasswordPermission": "Você não tem permissão para alterar esta senha.",
    "tempPasswordMin": "A senha temporária deve ter pelo menos 12 caracteres.",
    "tempPasswordMax": "A senha temporária deve ter no máximo 72 caracteres.",
    "confirmTempAssignment": "Deseja definir esta senha temporária para o operador?",
    "tempPasswordAssigned": "Senha temporária atribuída.",
    "confirmDelete": "Tem certeza de que deseja excluir este relatório?",
    "reportDeleted": "Relatório excluído com sucesso.",
    "deleteFailed": "Não foi possível excluir o relatório.",
    "qrError": "Erro ao gerar o código QR.",
    "pdfError": "Não foi possível gerar o PDF.",
    "jpgError": "Não foi possível gerar o JPG.",
    "reportNotFound": "Relatório não encontrado.",
    "emailError": "Erro ao alterar o e-mail.",
    "passwordError": "Erro ao atualizar a senha.",
    "profileError": "Erro ao salvar o perfil.",
    "photoError": "Erro ao enviar a foto.",
    "photoSaveError": "Erro ao salvar a foto.",
    "tempPasswordError": "Erro ao definir a senha temporária.",
    "functionError": "Erro na função administrativa.",
    "communicationError": "Erro de comunicação.",
    "statusUpdated": "Status atualizado.",
    "noDeleteResult": "Nenhum relatório para excluir.",
    "passwordAuthorizationError": "Não foi possível autorizar a alteração da senha.",
    "supabaseMissing": "As credenciais do Supabase não foram configuradas.",
    "supabaseSetup": "Configure a URL e a chave pública do Supabase. Nunca use a chave service_role no navegador.",
    "noAbsence": "Sem ausência",
    "footer": "ADECOAGRO · ENERGIA EM CRESCIMENTO",
    "createNewPassword": "Criar nova senha",
    "newPasswordIntro": "Digite uma nova senha para sua conta.",
    "mandatoryPasswordTitle": "Atualização obrigatória de senha",
    "mandatoryPasswordText": "O administrador atribuiu uma senha temporária à sua conta. Para continuar, crie uma nova senha pessoal.",
    "changePasswordContinue": "Alterar senha e continuar",
    "profilePhotoAlt": "Foto do perfil",
    "mainAdminPrefix": "Administrador principal:",
    "limitPrefix": "Limite planejado:",
    "passwordPending": "Alteração de senha pendente",
    "tempPasswordMinLabel": "Senha temporária (mínimo de 12 caracteres)",
    "operatorMustChange": "O operador deverá criar sua própria senha antes de voltar a usar o sistema.",
    "changeEmailHeading": "Alterar e-mail",
    "changeEmailDescription": "O Supabase enviará um link para verificar o novo e-mail.",
    "passwordDescription": "Defina uma senha para entrar com e-mail além do Google, ou altere sua senha atual.",
    "confirmNewPassword": "Confirmar nova senha",
    "qrScanInstruction": "Escaneie para abrir este relatório.",
    "sending": "Enviando...",
    "installApp": "Instalar ADECOAGRO MINING CLOUD",
    "iosInstallHelp": "Para instalar: toque Compartilhar no navegador e escolha “Adicionar à Tela de Início”.",
    "installing": "Preparando instalação..."
  },
  "es-419": {
    "login": "Entrar con Google",
    "or": "O",
    "email": "Correo electrónico",
    "password": "Contraseña",
    "show": "Mostrar",
    "hide": "Ocultar",
    "loginEmail": "Entrar con correo y contraseña",
    "forgotPassword": "¿Olvidaste tu contraseña?",
    "googleRegistration": "El registro inicial de usuarios se realiza mediante Google. Después de acceder, podrás establecer una contraseña desde Mi perfil.",
    "emailPlaceholder": "Escribe tu correo electrónico",
    "passwordPlaceholder": "Escribe tu contraseña",
    "wait": "Espera...",
    "entering": "Entrando...",
    "loadingProfile": "Cargando perfil...",
    "newPassword": "Nueva contraseña",
    "confirmPassword": "Confirmar contraseña",
    "updatePassword": "Actualizar contraseña",
    "savePassword": "Guardar contraseña",
    "updating": "Actualizando...",
    "mandatoryPassword": "Debes establecer una nueva contraseña para continuar.",
    "temporaryPasswordInfo": "El administrador asignó una contraseña temporal. Crea tu propia contraseña para continuar.",
    "passwordContinue": "Define una contraseña de al menos 8 caracteres.",
    "logout": "Salir",
    "blocked": "Acceso bloqueado",
    "pendingStatus": "Registro pendiente",
    "waiting": "Espera la aprobación del administrador.",
    "contactAdmin": "Comunícate con el administrador.",
    "home": "Inicio",
    "history": "Historial general",
    "admin": "Administración de usuarios",
    "profile": "Mi perfil",
    "title": "Informe diario operacional",
    "date": "Fecha operacional",
    "shift": "Turno de trabajo",
    "operator": "Operador(es)",
    "rest": "Descanso / ausencia",
    "restPerson": "Nombre de la persona",
    "hash": "Hashrate (PH/s)",
    "online": "Mineradoras en operación (Un.)",
    "offline": "Mineradoras fuera de línea (Un.)",
    "availability": "Disponibilidad (%)",
    "power": "Potencia consumida por la planta (MW)",
    "month": "Consumo mensual (kWh)",
    "generators": "Generadores en operación",
    "events": "Incidencias",
    "maintenance": "Mantenimiento realizado",
    "pending": "Pendientes para el próximo turno",
    "guidance": "Orientaciones de supervisión",
    "save": "Guardar informe",
    "cancelEdit": "Cancelar edición",
    "selectShift": "Seleccionar turno",
    "select": "Seleccionar",
    "shiftA": "Turno A — 07:00 a 15:20",
    "shiftB": "Turno B — 15:20 a 23:20",
    "shiftC": "Turno C — 23:20 a 07:00",
    "noRest": "Sin descanso",
    "dayOff": "Descanso",
    "medicalLeave": "Certificado médico",
    "timeBank": "Banco de horas",
    "vacation": "Vacaciones",
    "absence": "Ausencia",
    "noReports": "No se encontraron informes.",
    "edit": "Editar",
    "delete": "Eliminar",
    "shareReport": "Compartir informe",
    "scanQR": "Leer código QR",
    "shareWhatsApp": "Compartir por WhatsApp",
    "close": "Cerrar",
    "operationalInfo": "INFORMACIÓN OPERACIONAL",
    "shiftDetails": "DETALLES DEL TURNO",
    "workShift": "TURNO DE TRABAJO",
    "operators": "OPERADORES",
    "restLabel": "DESCANSO",
    "availabilityLabel": "DISPONIBILIDAD (%)",
    "onlineLabel": "MINERADORAS EN LÍNEA",
    "offlineLabel": "MINERADORAS FUERA DE LÍNEA",
    "powerLabel": "POTENCIA CONSUMIDA POR LA PLANTA (MW)",
    "monthLabel": "CONSUMO MENSUAL (kWh)",
    "generatorsLabel": "GENERADORES EN OPERACIÓN",
    "incidentsLabel": "INCIDENCIAS",
    "maintenanceLabel": "MANTENIMIENTO REALIZADO",
    "pendingLabel": "PENDIENTES DEL PRÓXIMO TURNO",
    "guidanceLabel": "ORIENTACIONES DE SUPERVISIÓN",
    "reportSubtitle": "INFORME DIARIO OPERACIONAL",
    "dateLabel": "FECHA",
    "shiftLabel": "TURNO",
    "noRestLabel": "Sin descanso",
    "mainAdmin": "Administrador principal",
    "accountLimit": "Límite previsto: 1 administrador + 9 operadores.",
    "approve": "Aprobar",
    "block": "Bloquear",
    "assignTempPassword": "Asignar contraseña temporal",
    "tempPasswordLabel": "Contraseña temporal",
    "tempPasswordPlaceholder": "Escribe la contraseña temporal",
    "confirmTempPassword": "Confirmar contraseña temporal",
    "assigning": "Asignando...",
    "cancel": "Cancelar",
    "tempPasswordInfo": "El operador deberá cambiar la contraseña temporal en su próximo acceso.",
    "passwordChangePending": "Cambio de contraseña pendiente",
    "accountStatus": "Estado de la cuenta",
    "accountType": "Tipo de cuenta",
    "changePhoto": "Cambiar foto",
    "uploadingPhoto": "Subiendo foto...",
    "profileName": "Nombre del perfil",
    "namePlaceholder": "Escribe tu nombre",
    "currentEmail": "Correo actual",
    "saveChanges": "Guardar cambios",
    "saving": "Guardando...",
    "changeEmail": "Cambiar correo",
    "emailVerificationInfo": "Se enviará un correo de confirmación para completar el cambio.",
    "newEmail": "Nuevo correo",
    "newEmailPlaceholder": "Escribe el nuevo correo",
    "send": "Enviar",
    "requestEmailChange": "Solicitar cambio de correo",
    "passwordSection": "Contraseña",
    "passwordInfo": "Puedes establecer o cambiar tu contraseña de acceso.",
    "minPassword": "Mínimo 8 caracteres",
    "repeatPassword": "Repite la contraseña",
    "updatePasswordButton": "Actualizar contraseña",
    "accountInfo": "Información de la cuenta",
    "lastAccess": "Último acceso",
    "unavailable": "No disponible",
    "currentStatus": "Estado actual",
    "filterDate": "Filtrar por fecha",
    "filterShift": "Filtrar por turno",
    "filterOperator": "Buscar operador",
    "allShifts": "Todos los turnos",
    "allDates": "Todas las fechas",
    "clearFilters": "Limpiar filtros",
    "results": "Informes encontrados",
    "dashboard": "Indicadores operacionales",
    "latestReport": "Datos del informe más reciente",
    "noDashboardData": "Todavía no hay informes para mostrar indicadores.",
    "minersOnline": "Mineradoras en línea",
    "minersOffline": "Mineradoras fuera de línea",
    "activeGenerators": "Generadores activos",
    "electricity": "Potencia consumida por la planta",
    "enterEmailPassword": "Ingresa tu correo y contraseña.",
    "enterAccountEmail": "Ingresa el correo de tu cuenta.",
    "invalidEmail": "Correo electrónico no válido.",
    "passwordMin": "La contraseña debe tener al menos 8 caracteres.",
    "passwordMaxBytes": "La contraseña no puede superar los 72 bytes.",
    "passwordMismatch": "Las contraseñas no coinciden.",
    "passwordUpdated": "Contraseña actualizada correctamente.",
    "emailSent": "Si la cuenta existe, recibirás un enlace de recuperación.",
    "emailChangeSent": "Enviamos un correo para confirmar el cambio.",
    "photoInvalid": "Selecciona un archivo de imagen válido.",
    "photoTooLarge": "La foto debe pesar como máximo 3 MB.",
    "loginRequired": "Debes iniciar sesión.",
    "photoUpdated": "Foto actualizada.",
    "nameRequired": "Ingresa tu nombre.",
    "profileUpdated": "Perfil actualizado.",
    "selectWorkShift": "Selecciona el turno de trabajo.",
    "selectOperationalDate": "Ingresa la fecha operacional.",
    "minersLimit": "El total de mineradoras en línea y fuera de línea no puede superar 1280.",
    "minersNegative": "La cantidad de mineradoras no puede ser negativa.",
    "generatorsLimit": "La cantidad de generadores debe estar entre 0 y 3.",
    "restPersonRequired": "Ingresa el nombre de la persona relacionada con el descanso/ausencia.",
    "reportSaved": "Informe guardado correctamente.",
    "noEditPermission": "No tienes permiso para editar este informe.",
    "noDeletePermission": "No tienes permiso para eliminar este informe.",
    "noPasswordPermission": "No tienes permiso para cambiar esta contraseña.",
    "tempPasswordMin": "La contraseña temporal debe tener al menos 12 caracteres.",
    "tempPasswordMax": "La contraseña temporal debe tener como máximo 72 caracteres.",
    "confirmTempAssignment": "¿Deseas asignar esta contraseña temporal al operador?",
    "tempPasswordAssigned": "Contraseña temporal asignada.",
    "confirmDelete": "¿Seguro que deseas eliminar este informe?",
    "reportDeleted": "Informe eliminado correctamente.",
    "deleteFailed": "No se pudo eliminar el informe.",
    "qrError": "Error al generar el código QR.",
    "pdfError": "No se pudo generar el PDF.",
    "jpgError": "No se pudo generar el JPG.",
    "reportNotFound": "No se encontró el informe.",
    "emailError": "Error al cambiar el correo.",
    "passwordError": "Error al actualizar la contraseña.",
    "profileError": "Error al guardar el perfil.",
    "photoError": "Error al subir la foto.",
    "photoSaveError": "Error al guardar la foto.",
    "tempPasswordError": "Error al asignar la contraseña temporal.",
    "functionError": "Error en la función administrativa.",
    "communicationError": "Error de comunicación.",
    "statusUpdated": "Estado actualizado.",
    "noDeleteResult": "No hay informes para eliminar.",
    "passwordAuthorizationError": "No se pudo autorizar el cambio de contraseña.",
    "supabaseMissing": "No se configuraron las credenciales de Supabase.",
    "supabaseSetup": "Configura la URL y la clave pública de Supabase. Nunca uses la clave service_role en el navegador.",
    "noAbsence": "Sin ausencia",
    "footer": "ADECOAGRO · ENERGÍA EN CRECIMIENTO",
    "createNewPassword": "Crear nueva contraseña",
    "newPasswordIntro": "Ingresa una nueva contraseña para tu cuenta.",
    "mandatoryPasswordTitle": "Actualización obligatoria de contraseña",
    "mandatoryPasswordText": "El administrador asignó una contraseña temporal a tu cuenta. Para continuar, crea una nueva contraseña personal.",
    "changePasswordContinue": "Cambiar contraseña y continuar",
    "profilePhotoAlt": "Foto de perfil",
    "mainAdminPrefix": "Administrador principal:",
    "limitPrefix": "Límite previsto:",
    "passwordPending": "Cambio de contraseña pendiente",
    "tempPasswordMinLabel": "Contraseña temporal (mínimo 12 caracteres)",
    "operatorMustChange": "El operador deberá crear su propia contraseña antes de volver a utilizar el sistema.",
    "changeEmailHeading": "Cambiar correo electrónico",
    "changeEmailDescription": "Supabase enviará un enlace para verificar el nuevo correo.",
    "passwordDescription": "Establece una contraseña para entrar con correo además de Google, o cambia tu contraseña actual.",
    "confirmNewPassword": "Confirmar nueva contraseña",
    "qrScanInstruction": "Escanea para abrir este informe.",
    "sending": "Enviando...",
    "installApp": "Instalar ADECOAGRO MINING CLOUD",
    "iosInstallHelp": "Para instalar: toca Compartir en el navegador y selecciona “Agregar a pantalla de inicio”.",
    "installing": "Preparando instalación..."
  },
  "en-US": {
    "login": "Sign in with Google",
    "or": "OR",
    "email": "Email address",
    "password": "Password",
    "show": "Show",
    "hide": "Hide",
    "loginEmail": "Sign in with email and password",
    "forgotPassword": "Forgot your password?",
    "googleRegistration": "Initial user registration is done through Google. After signing in, you can set a password in My Profile.",
    "emailPlaceholder": "Enter your email",
    "passwordPlaceholder": "Enter your password",
    "wait": "Please wait...",
    "entering": "Signing in...",
    "loadingProfile": "Loading profile...",
    "newPassword": "New password",
    "confirmPassword": "Confirm password",
    "updatePassword": "Update password",
    "savePassword": "Save password",
    "updating": "Updating...",
    "mandatoryPassword": "You must set a new password to continue.",
    "temporaryPasswordInfo": "The administrator assigned a temporary password. Create your own password to continue.",
    "passwordContinue": "Set a password with at least 8 characters.",
    "logout": "Sign out",
    "blocked": "Access blocked",
    "pendingStatus": "Registration pending",
    "waiting": "Wait for administrator approval.",
    "contactAdmin": "Contact the administrator.",
    "home": "Home",
    "history": "General history",
    "admin": "User administration",
    "profile": "My profile",
    "title": "Daily operational report",
    "date": "Operational date",
    "shift": "Work shift",
    "operator": "Operator(s)",
    "rest": "Day off / absence",
    "restPerson": "Person's name",
    "hash": "Hashrate (PH/s)",
    "online": "Miners operating (Units)",
    "offline": "Miners offline (Units)",
    "availability": "Availability (%)",
    "power": "Plant power consumption (MW)",
    "month": "Monthly consumption (kWh)",
    "generators": "Generators operating",
    "events": "Occurrences",
    "maintenance": "Maintenance performed",
    "pending": "Pending for next shift",
    "guidance": "Supervisor instructions",
    "save": "Save report",
    "cancelEdit": "Cancel editing",
    "selectShift": "Select shift",
    "select": "Select",
    "shiftA": "Shift A — 07:00 to 15:20",
    "shiftB": "Shift B — 15:20 to 23:20",
    "shiftC": "Shift C — 23:20 to 07:00",
    "noRest": "No absence",
    "dayOff": "Day off",
    "medicalLeave": "Medical leave",
    "timeBank": "Time bank",
    "vacation": "Vacation",
    "absence": "Absence",
    "noReports": "No reports found.",
    "edit": "Edit",
    "delete": "Delete",
    "shareReport": "Share report",
    "scanQR": "Scan QR code",
    "shareWhatsApp": "Share on WhatsApp",
    "close": "Close",
    "operationalInfo": "OPERATIONAL INFORMATION",
    "shiftDetails": "SHIFT DETAILS",
    "workShift": "WORK SHIFT",
    "operators": "OPERATORS",
    "restLabel": "DAY OFF",
    "availabilityLabel": "AVAILABILITY (%)",
    "onlineLabel": "MINERS ONLINE",
    "offlineLabel": "MINERS OFFLINE",
    "powerLabel": "PLANT POWER CONSUMPTION (MW)",
    "monthLabel": "MONTHLY CONSUMPTION (kWh)",
    "generatorsLabel": "GENERATORS OPERATING",
    "incidentsLabel": "OCCURRENCES",
    "maintenanceLabel": "MAINTENANCE PERFORMED",
    "pendingLabel": "NEXT SHIFT PENDING ITEMS",
    "guidanceLabel": "SUPERVISOR INSTRUCTIONS",
    "reportSubtitle": "DAILY OPERATIONAL REPORT",
    "dateLabel": "DATE",
    "shiftLabel": "SHIFT",
    "noRestLabel": "No absence",
    "mainAdmin": "Main administrator",
    "accountLimit": "Planned limit: 1 administrator + 9 operators.",
    "approve": "Approve",
    "block": "Block",
    "assignTempPassword": "Set temporary password",
    "tempPasswordLabel": "Temporary password",
    "tempPasswordPlaceholder": "Enter temporary password",
    "confirmTempPassword": "Confirm temporary password",
    "assigning": "Assigning...",
    "cancel": "Cancel",
    "tempPasswordInfo": "The operator will be asked to change the temporary password at next sign-in.",
    "passwordChangePending": "Password change pending",
    "accountStatus": "Account status",
    "accountType": "Account type",
    "changePhoto": "Change photo",
    "uploadingPhoto": "Uploading photo...",
    "profileName": "Profile name",
    "namePlaceholder": "Enter your name",
    "currentEmail": "Current email",
    "saveChanges": "Save changes",
    "saving": "Saving...",
    "changeEmail": "Change email",
    "emailVerificationInfo": "A confirmation email will be sent to complete the change.",
    "newEmail": "New email",
    "newEmailPlaceholder": "Enter new email",
    "send": "Send",
    "requestEmailChange": "Request email change",
    "passwordSection": "Password",
    "passwordInfo": "You can set or change your sign-in password.",
    "minPassword": "At least 8 characters",
    "repeatPassword": "Repeat password",
    "updatePasswordButton": "Update password",
    "accountInfo": "Account information",
    "lastAccess": "Last access",
    "unavailable": "Unavailable",
    "currentStatus": "Current status",
    "filterDate": "Filter by date",
    "filterShift": "Filter by shift",
    "filterOperator": "Search operator",
    "allShifts": "All shifts",
    "allDates": "All dates",
    "clearFilters": "Clear filters",
    "results": "Reports found",
    "dashboard": "Operational indicators",
    "latestReport": "Latest report data",
    "noDashboardData": "There are no reports yet to display indicators.",
    "minersOnline": "Miners online",
    "minersOffline": "Miners offline",
    "activeGenerators": "Active generators",
    "electricity": "Plant power consumption",
    "enterEmailPassword": "Enter your email and password.",
    "enterAccountEmail": "Enter your account email.",
    "invalidEmail": "Invalid email address.",
    "passwordMin": "Password must contain at least 8 characters.",
    "passwordMaxBytes": "Password cannot exceed 72 bytes.",
    "passwordMismatch": "Passwords do not match.",
    "passwordUpdated": "Password updated successfully.",
    "emailSent": "If the account exists, you will receive a recovery link.",
    "emailChangeSent": "We sent an email to confirm the change.",
    "photoInvalid": "Select a valid image file.",
    "photoTooLarge": "The photo must be no larger than 3 MB.",
    "loginRequired": "You must sign in.",
    "photoUpdated": "Photo updated.",
    "nameRequired": "Enter your name.",
    "profileUpdated": "Profile updated.",
    "selectWorkShift": "Select the work shift.",
    "selectOperationalDate": "Enter the operational date.",
    "minersLimit": "Online and offline miners cannot exceed 1280 in total.",
    "minersNegative": "Miner count cannot be negative.",
    "generatorsLimit": "The number of generators must be between 0 and 3.",
    "restPersonRequired": "Enter the name of the person related to the absence.",
    "reportSaved": "Report saved successfully.",
    "noEditPermission": "You do not have permission to edit this report.",
    "noDeletePermission": "You do not have permission to delete this report.",
    "noPasswordPermission": "You do not have permission to change this password.",
    "tempPasswordMin": "Temporary password must contain at least 12 characters.",
    "tempPasswordMax": "Temporary password must be no longer than 72 characters.",
    "confirmTempAssignment": "Do you want to set this temporary password for the operator?",
    "tempPasswordAssigned": "Temporary password assigned.",
    "confirmDelete": "Are you sure you want to delete this report?",
    "reportDeleted": "Report deleted successfully.",
    "deleteFailed": "Could not delete the report.",
    "qrError": "Error generating QR code.",
    "pdfError": "Could not generate PDF.",
    "jpgError": "Could not generate JPG.",
    "reportNotFound": "Report not found.",
    "emailError": "Error changing email.",
    "passwordError": "Error updating password.",
    "profileError": "Error saving profile.",
    "photoError": "Error uploading photo.",
    "photoSaveError": "Error saving photo.",
    "tempPasswordError": "Error setting temporary password.",
    "functionError": "Administrative function error.",
    "communicationError": "Communication error.",
    "statusUpdated": "Status updated.",
    "noDeleteResult": "No reports to delete.",
    "passwordAuthorizationError": "Could not authorize password change.",
    "supabaseMissing": "Supabase credentials are not configured.",
    "supabaseSetup": "Configure the Supabase URL and public key. Never use the service_role key in the browser.",
    "noAbsence": "No absence",
    "footer": "ADECOAGRO · ENERGY IN GROWTH",
    "createNewPassword": "Create new password",
    "newPasswordIntro": "Enter a new password for your account.",
    "mandatoryPasswordTitle": "Password update required",
    "mandatoryPasswordText": "The administrator assigned a temporary password to your account. Create a new personal password to continue.",
    "changePasswordContinue": "Change password and continue",
    "profilePhotoAlt": "Profile photo",
    "mainAdminPrefix": "Main administrator:",
    "limitPrefix": "Planned limit:",
    "passwordPending": "Password change pending",
    "tempPasswordMinLabel": "Temporary password (minimum 12 characters)",
    "operatorMustChange": "The operator must create their own password before using the system again.",
    "changeEmailHeading": "Change email address",
    "changeEmailDescription": "Supabase will send a link to verify the new email address.",
    "passwordDescription": "Set a password to sign in with email in addition to Google, or change your current password.",
    "confirmNewPassword": "Confirm new password",
    "qrScanInstruction": "Scan to open this report.",
    "sending": "Sending...",
    "installApp": "Install ADECOAGRO MINING CLOUD",
    "iosInstallHelp": "To install: tap Share in your browser and choose “Add to Home Screen”.",
    "installing": "Preparing installation..."
  }
};

function getLocalDate(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function getOperationalInfo(date = new Date()) {
  const minutes = date.getHours() * 60 + date.getMinutes();

  let work_shift;
  const operationalDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );

  if (minutes >= 420 && minutes < 920) {
    work_shift = "A";
  } else if (minutes >= 920 && minutes < 1400) {
    work_shift = "B";
  } else {
    work_shift = "C";

    if (minutes < 420) {
      operationalDate.setDate(operationalDate.getDate() - 1);
    }
  }

  return {
    report_date: getLocalDate(operationalDate),
    work_shift
  };
}


function createBlankForm() {
  return {
    ...getOperationalInfo(),
    operator_assignments: [],
    hashrate: "",
    miners_online: "",
    miners_offline: "",
    container_miners_online: "",
    container_availability: "",
    availability: "",
    power_mw: "",
    monthly_kwh: "",

    // Consumo de energía por turno
    consumption_shift_a_kwh: "",
    consumption_shift_b_kwh: "",
    consumption_shift_c_kwh: "",
    meter_reset_detected: false,
    meter_reset_estimated_kwh: "",
    meter_reset_previous_reading: "",
    meter_reset_base_reading: "",

    generators_online: "",
    incidents: "",
    maintenance: "",
    next_shift_pending: "",
    supervisor_guidance: ""
  };
}


const fields = [
  // Identificação do relatório
  "report_date",
  "work_shift",

  // Indicadores operacionais
  "hashrate",
  "availability",
  "miners_online",
  "miners_offline",
  "container_miners_online",
  "container_availability",
  "monthly_kwh",

  // Consumo de energia por turno
  "consumption_shift_a_kwh",
  "consumption_shift_b_kwh",
  "consumption_shift_c_kwh",

  "generators_online",
  "power_mw",

  // Registros e orientações do turno
  "incidents",
  "maintenance",
  "next_shift_pending",
  "supervisor_guidance"
];

const reportStyles = {
  container: {
    backgroundColor: "#ffffff",
    color: "#182923",
    border: "1px solid #cbd8ce",
    borderRadius: "12px",
    padding: "18px",
    width: "100%",
    fontFamily: "Arial, sans-serif",
    boxSizing: "border-box"
  },
  christmasContainer: {
    border: "6px double #b58a32",
    borderRadius: "12px",
    background: "linear-gradient(180deg, #fffdf5 0%, #ffffff 18%, #ffffff 82%, #fffdf5 100%)",
    boxShadow: "inset 0 0 0 3px #1c6040, inset 0 0 0 7px #fffdf5, 0 2px 10px rgba(28, 96, 64, 0.10)",
    padding: "17px"
  },
  decoration: {
    color: "#a52a35",
    textAlign: "center",
    fontSize: "15px",
    fontWeight: "bold",
    letterSpacing: "3px",
    margin: "0 0 10px"
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "16px",
    borderBottom: "3px solid #1c6040",
    paddingBottom: "14px",
    marginBottom: "14px",
    textAlign: "center",
    flexWrap: "wrap"
  },
  christmasHeader: { borderBottom: "3px solid #b58a32" },
  logo: {
    width: "95px",
    height: "75px",
    objectFit: "contain"
  },
  brand: {
    color: "#164d35",
    fontSize: "19px",
    fontWeight: "bold",
    margin: "0 0 5px"
  },
  subtitle: {
    color: "#607268",
    fontSize: "11px",
    letterSpacing: "1px",
    margin: 0
  },
  sectionTitle: {
    background: "#164d35",
    color: "#ffffff",
    padding: "9px 12px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "bold",
    margin: "16px 0 9px",
    letterSpacing: "0.4px"
  },
  christmasSectionTitle: {
    background: "linear-gradient(90deg, #0d4a30, #176b43)",
    borderLeft: "4px solid #c49a42"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "9px"
  },
  cell: {
    border: "1px solid #b9cbbd",
    borderRadius: "8px",
    padding: "11px",
    minWidth: 0,
    background: "#fbfdfb",
    boxSizing: "border-box",
    boxShadow: "0 1px 3px rgba(20, 65, 43, 0.07)"
  },
  christmasCell: {
    borderColor: "#c7b276",
    background: "linear-gradient(180deg, #fffefa 0%, #ffffff 100%)",
    boxShadow: "inset 0 2px 0 rgba(181, 138, 50, 0.18), 0 1px 4px rgba(20, 65, 43, 0.08)"
  },
  cellLabel: {
    display: "block",
    color: "#26704b",
    fontSize: "10px",
    fontWeight: "bold",
    textTransform: "uppercase",
    marginBottom: "7px"
  },
  cellValue: {
    display: "block",
    color: "#182923",
    fontSize: "14px",
    fontWeight: "600",
    overflowWrap: "anywhere",
    whiteSpace: "pre-wrap",
    minHeight: "18px",
    lineHeight: 1.45
  },
  detailsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gridAutoFlow: "row",
    alignItems: "stretch",
    gap: "10px",
    width: "100%",
    boxSizing: "border-box"
  },
  detailCard: {
    border: "1px solid #c8d7cd",
    borderRadius: "8px",
    overflow: "hidden",
    background: "#ffffff",
    minWidth: 0,
    width: "100%",
    boxSizing: "border-box"
  },
  christmasDetailCard: {
    border: "1px solid #c7a85e",
    boxShadow: "0 1px 4px rgba(20, 65, 43, 0.10)",
    background: "#fffefa"
  },
  detailCardWide: { gridColumn: "1 / span 2" },
  detailHeading: {
    background: "#164d35",
    color: "#ffffff",
    padding: "9px 11px",
    fontSize: "11px",
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: "0.35px"
  },
  christmasDetailHeading: { background: "linear-gradient(90deg, #0d4a30, #176b43)" },
  detailValue: {
    display: "block",
    padding: "12px",
    color: "#182923",
    fontSize: "13px",
    fontWeight: "500",
    lineHeight: 1.55,
    overflowWrap: "anywhere",
    whiteSpace: "pre-wrap",
    minHeight: "42px"
  },
  footer: {
    borderTop: "1px solid #cbd8ce",
    marginTop: "16px",
    paddingTop: "10px",
    color: "#718078",
    fontSize: "10px",
    textAlign: "center"
  },
  christmasFooter: { borderTop: "1px solid #b58a32", color: "#8b2633" }
};

function VoiceField({ as = "textarea", value, onChange, lang = "pt-BR", rows = 3, disabled = false, ...props }) {
  const [listening, setListening] = React.useState(false);
  const [voiceError, setVoiceError] = React.useState("");
  const recognitionRef = React.useRef(null);
  const valueRef = React.useRef(value);
  valueRef.current = value;

  const voiceText = lang === "es-419"
    ? { start: "Dictar por voz", stop: "Detener dictado", unsupported: "Dictado por voz no compatible con este navegador.", denied: "No fue posible acceder al micrófono. Verifique el permiso." }
    : lang === "en-US"
      ? { start: "Voice dictation", stop: "Stop dictation", unsupported: "Voice dictation is not supported by this browser.", denied: "Could not access the microphone. Check its permission." }
      : { start: "Ditado por voz", stop: "Parar ditado", unsupported: "Ditado por voz não compatível com este navegador.", denied: "Não foi possível acessar o microfone. Verifique a permissão." };

  React.useEffect(() => () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.onend = null; recognitionRef.current.stop(); } catch (_) {}
    }
  }, []);

  function toggleVoice() {
    if (listening) {
      try { recognitionRef.current?.stop(); } catch (_) {}
      setListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError(voiceText.unsupported);
      return;
    }

    setVoiceError("");
    try {
      const recognition = new SpeechRecognition();
      const browserLanguage = (navigator.language || "").toLowerCase();
      recognition.lang = browserLanguage.startsWith("es")
        ? "es-ES"
        : browserLanguage.startsWith("en")
          ? "en-US"
          : browserLanguage.startsWith("pt")
            ? "pt-BR"
            : lang === "es-419" ? "es-ES" : lang === "en-US" ? "en-US" : "pt-BR";
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.onresult = event => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) transcript += event.results[i][0].transcript;
        }
        if (transcript.trim()) {
          const current = String(valueRef.current || "");
          const separator = current && !/[\\s]$/.test(current) ? " " : "";
          const updated = current + separator + transcript.trim();
          valueRef.current = updated;
          onChange(updated);
        }
      };
      recognition.onerror = event => {
        setListening(false);
        setVoiceError(event.error === "not-allowed" || event.error === "service-not-allowed" ? voiceText.denied : voiceText.denied);
      };
      recognition.onend = () => setListening(false);
      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch (_) {
      setListening(false);
      setVoiceError(voiceText.denied);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, width: "100%" }}>
      <div style={{ display: "flex", alignItems: "stretch", gap: 7 }}>
        {as === "textarea" ? (
          <textarea {...props} rows={rows} lang={lang} spellCheck={true} value={value} disabled={disabled}
            onChange={e => onChange(e.target.value)} style={{ ...(props.style || {}), flex: 1, minWidth: 0 }} />
        ) : (
          <input {...props} type="text" lang={lang} spellCheck={true} value={value} disabled={disabled}
            onChange={e => onChange(e.target.value)} style={{ ...(props.style || {}), flex: 1, minWidth: 0 }} />
        )}
        <button type="button" className={listening ? "danger" : "secondary"} onClick={toggleVoice}
          disabled={disabled} title={listening ? voiceText.stop : voiceText.start}
          aria-label={listening ? voiceText.stop : voiceText.start}
          style={{ minWidth: 46, padding: "8px 10px", alignSelf: as === "textarea" ? "stretch" : "center" }}>
          {listening ? "■" : "🎙️"}
        </button>
      </div>
      {listening && <small style={{ color: "#176b43", fontWeight: 600 }}>● {lang === "es-419" ? "Escuchando..." : lang === "en-US" ? "Listening..." : "Ouvindo..."}</small>}
      {voiceError && <small role="status" style={{ color: "#a33", fontSize: 12 }}>{voiceError}</small>}
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);

  // Atualiza o tema automaticamente mesmo se a aplicação ficar aberta na virada do mês.
  useEffect(() => {
    const updateCurrentMonth = () => setCurrentMonth(new Date().getMonth());
    const intervalId = window.setInterval(updateCurrentMonth, 60 * 1000);
    window.addEventListener("focus", updateCurrentMonth);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", updateCurrentMonth);
    };
  }, []);

  const [lang, setLang] = useState(
    localStorage.getItem("amc-lang") || "pt-BR"
  );

  const [form, setForm] = useState(createBlankForm);
  const [reports, setReports] = useState([]);
  const [sameDayReports, setSameDayReports] = useState([]);
  const [historyDate, setHistoryDate] = useState("");
  const [historyShift, setHistoryShift] = useState("");
  const [historyOperator, setHistoryOperator] = useState("");
  const [users, setUsers] = useState([]);
  const [operatorDirectory, setOperatorDirectory] = useState([]);
  const [newDirectoryOperator, setNewDirectoryOperator] = useState("");
  const [editingDirectoryOperator, setEditingDirectoryOperator] = useState(null);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const [savingReport, setSavingReport] = useState(false);

  const [qrReport, setQrReport] = useState(null);
  const [publicReport, setPublicReport] = useState(null);
  const [publicReportLoading, setPublicReportLoading] = useState(false);
  const [qrImage, setQrImage] = useState("");
  const [publicReportUrl, setPublicReportUrl] = useState("");
  const [savedReport, setSavedReport] = useState(null);
  const [sharingQR, setSharingQR] = useState(false);

  const [activeSection, setActiveSection] = useState("home");
  const [profileName, setProfileName] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Autenticación por correo y contraseña
 const [authEmail, setAuthEmail] = useState(""); // Acepta correo o nombre de usuario
const [authPassword, setAuthPassword] = useState("");
const [usernameToSet, setUsernameToSet] = useState("");
const [usernameSaving, setUsernameSaving] = useState(false);
const [newOperatorName, setNewOperatorName] = useState("");
const [newOperatorHasEmail, setNewOperatorHasEmail] = useState(true);
const [newOperatorEmail, setNewOperatorEmail] = useState("");
const [newOperatorPassword, setNewOperatorPassword] = useState("");
const [createOperatorLoading, setCreateOperatorLoading] = useState(false);
const [createdOperatorAccess, setCreatedOperatorAccess] = useState(null);
const [showPassword, setShowPassword] = useState(false);
const [showEmailLogin, setShowEmailLogin] = useState(false);
const [authLoading, setAuthLoading] = useState(false);

  // Instalación PWA (Chrome/Edge/Android y ayuda manual para iPhone/iPad)
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [isAppInstalled, setIsAppInstalled] = useState(false);
  const [showIOSInstallHelp, setShowIOSInstallHelp] = useState(false);
  const isIOSDevice = /iphone|ipad|ipod/i.test(window.navigator.userAgent);

  // Recuperación y establecimiento de contraseña
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Cambio de correo
  const [newEmail, setNewEmail] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);

  // Fotografía de perfil
  const [photoLoading, setPhotoLoading] = useState(false);

  // Administración de contraseñas temporales
  const [temporaryPasswordUser, setTemporaryPasswordUser] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [temporaryPasswordLoading, setTemporaryPasswordLoading] = useState(false);

  const t = translations[lang] || translations["pt-BR"];
  // Carregar automaticamente os consumos A e B ao selecionar o turno C

useEffect(() => {
  if (
    !form.report_date ||
    form.work_shift !== "C" ||
    !session?.user?.id
  ) {
    return;
  }

  let active = true;

  async function loadSameDayConsumptions() {
    const { data, error } = await supabase
      .from("daily_reports")
      .select("*")
      .eq("report_date", form.report_date)
      .in("work_shift", ["A", "B", "C"]);

    if (!active) return;

    if (error) {
      setNotice(
        "No se pudieron cargar las lecturas de los turnos A y B: " +
        error.message
      );
      return;
    }

    const dayReports = data || [];
    setSameDayReports(dayReports);

    const reportA = dayReports.find(
      item => item.work_shift === "A"
    );

    const reportB = dayReports.find(
      item => item.work_shift === "B"
    );

    const reportC = dayReports.find(
      item => item.work_shift === "C"
    );

    const consumptionA =
      reportA?.consumption_shift_a_kwh ??
      reportA?.shift_a_consumption_kwh ??
      reportC?.consumption_shift_a_kwh ??
      reportC?.shift_a_consumption_kwh ??
      "";

    const consumptionB =
      reportB?.consumption_shift_b_kwh ??
      reportB?.shift_b_consumption_kwh ??
      reportC?.consumption_shift_b_kwh ??
      reportC?.shift_b_consumption_kwh ??
      "";

    if (!active) return;

    setForm(previous => ({
      ...previous,
      consumption_shift_a_kwh: consumptionA,
      consumption_shift_b_kwh: consumptionB
    }));
  }

  loadSameDayConsumptions();

  return () => {
    active = false;
  };
}, [
  form.report_date,
  form.work_shift,
  session?.user?.id
]);

const onlineValue = Number(form.miners_online || 0);

const offlineValue = form.miners_online === ""
  ? ""
  : Math.max(0, TOTAL_MINERS - onlineValue);

const availability = form.miners_online === ""
  ? "0.00"
  : (
      (onlineValue / TOTAL_MINERS) * 100
    ).toFixed(2);

const containerOnlineValue = Number(form.container_miners_online || 0);
const containerAvailability = form.container_miners_online === ""
  ? ""
  : ((containerOnlineValue / TOTAL_CONTAINER_MINERS) * 100).toFixed(2);

// Prévia automática do acumulado mensal com base nas leituras dos turnos A, B e C.
const monthlyConsumptionPreview = form.report_date
  ? calculateMeterConsumption(
      [
        ...reports.filter(report => report.id !== editing),
        {
          report_date: form.report_date,
          work_shift: form.work_shift,
          consumption_shift_a_kwh: form.consumption_shift_a_kwh || null,
          consumption_shift_b_kwh: form.consumption_shift_b_kwh || null,
          consumption_shift_c_kwh: form.consumption_shift_c_kwh || null
        }
      ],
      form.report_date.slice(0, 7)
    ).monthlyTotal
  : 0;

  const isAdmin =
    (profile?.role === "admin" && profile?.status === "approved") ||
    session?.user?.email?.toLowerCase() === ADMIN;

  const userName =
    profile?.full_name ||
    session?.user?.user_metadata?.full_name ||
    session?.user?.user_metadata?.name ||
    session?.user?.email ||
    "Usuario";

  const profilePhoto =
    profile?.avatar_url ||
    session?.user?.user_metadata?.avatar_url ||
    session?.user?.user_metadata?.picture ||
    "";

  const mustChangePassword =
    Boolean(profile?.must_change_password);

  const latestReport = reports[0] || null;
const sharedId = new URLSearchParams(
  window.location.search
).get("report");

const filteredReports = reports.filter(report => {
  if (sharedId) {
    return String(report.id) === String(sharedId);
  }

  const matchesDate =
    !historyDate || report.report_date === historyDate;

  const matchesShift =
    !historyShift || report.work_shift === historyShift;

  const matchesOperator =
    !historyOperator ||
    (String(report.operators || "") + " " + (report.operator_assignments || []).map(item => item.name).join(" ")).toLowerCase().includes(historyOperator.toLowerCase());

  return matchesDate && matchesShift && matchesOperator;
});   useEffect(() => {
    if (!configured) return;

    const hash = new URLSearchParams(
      window.location.hash.replace(/^#/, "")
    );

    if (hash.get("type") === "recovery") {
      setRecoveryMode(true);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
  async function initializeSession() {
    const { data, error } = await supabase.auth.getSession();

    if (!mounted) return;

    if (error) {
      setNotice(error.message);
      return;
    }

    setSession(data.session);
  }

  initializeSession();

  const {
    data: { subscription }
  } = supabase.auth.onAuthStateChange((event, newSession) => {
    if (!mounted) return;

    setSession(newSession);

    if (event === "PASSWORD_RECOVERY") {
      setRecoveryMode(true);
    }
  });

  return () => {
    mounted = false;
    subscription.unsubscribe();
  };
}, []);

  // Detecta si el navegador permite instalar la PWA o si ya está instalada.
  useEffect(() => {
    const handleBeforeInstallPrompt = event => {
      event.preventDefault();
      setDeferredInstallPrompt(event);
    };

    const handleAppInstalled = () => {
      setIsAppInstalled(true);
      setDeferredInstallPrompt(null);
      setShowIOSInstallHelp(false);
    };

    const displayMode = window.matchMedia("(display-mode: standalone)");
    const updateInstalledState = () => {
      setIsAppInstalled(
        displayMode.matches || window.navigator.standalone === true
      );
    };

    updateInstalledState();
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    displayMode.addEventListener?.("change", updateInstalledState);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
      displayMode.removeEventListener?.("change", updateInstalledState);
    };
  }, []);

  async function installApp() {
    if (!deferredInstallPrompt) {
      setShowIOSInstallHelp(true);
      return;
    }

    await deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    setDeferredInstallPrompt(null);
  }

 
useEffect(() => {
  if (session) {
    loadProfile(session);
  } else {
    setProfile(null);
    setReports([]);
    setUsers([]);
  }
}, [session]);


  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("report")) {
      setActiveSection("history");
    }
  }, []);

  // A leitura pública do QR usa uma função RPC restrita ao ID do relatório.
  // Não exige sessão e não concede leitura pública da tabela inteira.
  useEffect(() => {
    if (!sharedId) return;

    let active = true;
    setPublicReportLoading(true);

    async function loadPublicReport() {
      const { data, error } = await supabase.rpc("get_public_daily_report", {
        p_report_id: sharedId
      });

      if (!active) return;

      if (error || !data) {
        setPublicReport(null);
        setNotice(error?.message || t.reportNotFound);
      } else {
        setPublicReport(data);
        setReports([data]);
      }

      setPublicReportLoading(false);
    }

    loadPublicReport();

    return () => {
      active = false;
    };
  }, [sharedId]);



async function loadProfile(currentSession = session) {
  if (!currentSession?.user?.id) return;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", currentSession.user.id)
    .maybeSingle();

  if (error) {
    setNotice(error.message);
    return;
  }

  if (!data) {
    setProfile(null);
    setNotice(
      "No se encontró el perfil de este usuario. Contacta al administrador."
    );
    return;
  }

  setProfile(data);

  setProfileName(
    data.full_name ||
    currentSession.user.user_metadata?.full_name ||
    currentSession.user.user_metadata?.name ||
    ""
  );

  if (
    data.status === "approved" &&
    !data.must_change_password
  ) {
    await loadReports();
    await loadOperatorDirectory();

    if (
      data.role === "admin" ||
      currentSession.user.email?.toLowerCase() === ADMIN
    ) {
      await loadUsers();
    }
  }
}


async function loadOperatorDirectory() {
  const { data, error } = await supabase
    .from("operator_directory")
    .select("id,name,active")
    .eq("active", true)
    .order("name", { ascending: true });

  if (error) {
    setOperatorDirectory([]);
    setNotice("No se pudo cargar el directorio de operadores: " + error.message);
    return;
  }
  setOperatorDirectory(data || []);
}

async function addDirectoryOperator(e) {
  e.preventDefault();
  const name = newDirectoryOperator.trim();
  if (!name) return;
  const { error } = await supabase
    .from("operator_directory")
    .insert({ name, active: true });
  if (error) {
    setNotice("No se pudo agregar el operador: " + error.message);
    return;
  }
  setNewDirectoryOperator("");
  await loadOperatorDirectory();
}

async function renameDirectoryOperator(id, nameValue) {
  const name = String(nameValue || "").trim();
  if (!name) return;
  const { error } = await supabase
    .from("operator_directory")
    .update({ name })
    .eq("id", id);
  if (error) {
    setNotice("No se pudo cambiar el nombre: " + error.message);
    return;
  }
  setEditingDirectoryOperator(null);
  await loadOperatorDirectory();
}

async function deactivateDirectoryOperator(id) {
  if (!window.confirm("¿Desactivar este operador? Los informes anteriores conservarán su nombre.")) return;
  const { error } = await supabase
    .from("operator_directory")
    .update({ active: false })
    .eq("id", id);
  if (error) {
    setNotice("No se pudo desactivar el operador: " + error.message);
    return;
  }
  await loadOperatorDirectory();
}

async function loadReports() {
  const sharedId = new URLSearchParams(
    window.location.search
  ).get("report");

  if (sharedId) {
    const { data: sharedReport, error: sharedError } = await supabase
      .from("daily_reports")
      .select("*")
      .eq("id", sharedId)
      .maybeSingle();

    if (sharedError) {
      setNotice(sharedError.message);
      return;
    }

    if (!sharedReport) {
      setReports([]);
      setNotice("No se encontró el informe solicitado.");
      return;
    }

    const reportMonth = sharedReport.report_date.slice(0, 7);

    const lastDay = new Date(
      Number(reportMonth.slice(0, 4)),
      Number(reportMonth.slice(5, 7)),
      0
    ).toISOString().slice(0, 10);

    // Carregar as leituras anteriores e as do mês consultado
    const { data, error } = await supabase
      .from("daily_reports")
      .select("*")
      .lte("report_date", lastDay)
      .order("report_date", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      setNotice(error.message);
      setReports([sharedReport]);
      return;
    }

    setReports(data || [sharedReport]);
    return;
  }

  // Carregar todos os relatórios normalmente
  const { data, error } = await supabase
    .from("daily_reports")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    setNotice(error.message);
  } else {
    setReports(data || []);
  }
}

  async function loadUsers() {
    const { data, error } = await supabase
      .from("profiles")
      .select("id,email,full_name,username,login_code,has_personal_email,role,status,created_at,must_change_password")
      .order("created_at");

    if (error) {
      setNotice(error.message);
    } else {
      setUsers(data || []);
    }
  }

  // Acceso con Google
  async function signInGoogle() {
    setAuthLoading(true);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin
      }
    });

    if (error) {
      setNotice(error.message);
      setAuthLoading(false);
    }
  }

  // Acceso con correo personal o nombre de usuario.
  // El correo interno de cuentas sin email nunca se consulta desde el navegador.
  async function signInEmail(e) {
    e.preventDefault();

    const identifier = authEmail.trim();
    if (!identifier || !authPassword) {
      setNotice("Ingresa tu correo o nombre de usuario y tu contraseña.");
      return;
    }

    setAuthLoading(true);
    setNotice("");

    try {
      if (identifier.includes("@")) {
        const { error } = await supabase.auth.signInWithPassword({
          email: identifier.toLowerCase(),
          password: authPassword
        });

        if (error) {
          setNotice("No se pudo iniciar sesión. Verifica tus datos.");
          return;
        }
      } else {
        const { data, error } = await supabase.functions.invoke(
          "username-login",
          {
            body: {
              username: identifier.toLowerCase(),
              password: authPassword
            }
          }
        );

        if (error || !data?.success || !data?.session?.access_token || !data?.session?.refresh_token) {
          setNotice(data?.message || "Usuario o contraseña incorrectos.");
          return;
        }

        const { error: sessionError } = await supabase.auth.setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token
        });

        if (sessionError) {
          setNotice("No se pudo establecer la sesión. Inténtalo nuevamente.");
          return;
        }
      }

      setAuthPassword("");
    } catch (error) {
      console.error("Error de inicio de sesión:", error);
      setNotice("Error de comunicación al iniciar sesión.");
    } finally {
      setAuthLoading(false);
    }
  }

  // Los usuarios existentes que todavía no tienen username deben registrarlo una vez.
  async function saveMyUsername(e) {
    e?.preventDefault();
    const clean = usernameToSet.trim().toLowerCase();

    if (!/^[a-z0-9][a-z0-9._-]{2,29}$/.test(clean)) {
      setNotice("El usuario debe tener entre 3 y 30 caracteres: letras minúsculas, números, punto, guion o guion bajo.");
      return;
    }

    setUsernameSaving(true);
    const { error } = await supabase.rpc("set_my_username", {
      p_username: clean
    });
    setUsernameSaving(false);

    if (error) {
      setNotice(error.message || "No se pudo guardar el nombre de usuario.");
      return;
    }

    setProfile(current => current ? { ...current, username: clean, login_code: null } : current);
    setUsernameToSet("");
    setNotice("Nombre de usuario guardado correctamente.");
  }

  // Crear operadores: el sistema genera un código inicial independiente del username.
  async function createOperator(e) {
    e?.preventDefault();
    if (!isAdmin) return;

    const fullName = newOperatorName.trim();
    const passwordBytes = new TextEncoder().encode(newOperatorPassword).length;

    if (!fullName) {
      setNotice("Ingresa el nombre completo del operador.");
      return;
    }
    if (newOperatorPassword.length < 12 || passwordBytes > 72) {
      setNotice("La contraseña temporal debe tener al menos 12 caracteres y no superar 72 bytes.");
      return;
    }
    if (newOperatorHasEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newOperatorEmail.trim())) {
      setNotice("Ingresa un correo personal válido.");
      return;
    }

    setCreateOperatorLoading(true);
    setCreatedOperatorAccess(null);
    setNotice("");

    try {
      const { data, error } = await supabase.functions.invoke("admin-manage-user", {
        body: {
          action: "create_operator",
          fullName,
          hasPersonalEmail: newOperatorHasEmail,
          personalEmail: newOperatorHasEmail ? newOperatorEmail.trim() : "",
          temporaryPassword: newOperatorPassword
        }
      });

      if (error || !data?.success || !data?.loginCode) {
        setNotice(data?.message || error?.message || "No se pudo crear el operador.");
        return;
      }

      setCreatedOperatorAccess({
        fullName,
        loginCode: data.loginCode,
        temporaryPassword: newOperatorPassword
      });
      setNewOperatorName("");
      setNewOperatorEmail("");
      setNewOperatorPassword("");
      setNewOperatorHasEmail(true);
      setNotice(data.message || "Operador creado correctamente.");
      await loadUsers();
    } catch (error) {
      console.error("Error creando operador:", error);
      setNotice("Error de comunicación al crear el operador.");
    } finally {
      setCreateOperatorLoading(false);
    }
  }

  // Registro inicial: se mantiene exclusivamente con Google.
  // La contraseña se establece posteriormente en el mismo usuario.

  // Recuperar contraseña por correo
  async function recoverPassword() {
    const email = authEmail.trim();

    if (!email || !email.includes("@")) {
      setNotice("La recuperación por correo solo está disponible para cuentas con correo personal. Si tu cuenta no tiene correo, solicita al administrador una contraseña temporal.");
      return;
    }

    setAuthLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(
      email,
      {
        redirectTo: window.location.origin
      }
    );

    setAuthLoading(false);

    if (error) {
      setNotice(`${t.emailError} ${error.message}`);
      return;
    }

    setNotice(
      "Si existe una cuenta con ese correo, recibirás un enlace para recuperar tu contraseña."
    );
  }

  // Establecer o cambiar contraseña propia
  async function updateOwnPassword(e) {
    e?.preventDefault();

    if (newPassword.length < 8) {
      setNotice(t.passwordMin);
      return;
    }

    if (new TextEncoder().encode(newPassword).length > 72) {
      setNotice(t.passwordMaxBytes);
      return;
    }

    if (newPassword !== confirmPassword) {
      setNotice(t.passwordMismatch);
      return;
    }

    setPasswordLoading(true);

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      setPasswordLoading(false);
      setNotice(`${t.passwordError} ${error.message}`);
      return;
    }

    // Si la contraseña era temporal, se libera la cuenta
    // solamente después de cambiarla correctamente.
    if (mustChangePassword) {
      const { error: rpcError } = await supabase.rpc(
        "complete_password_change"
      );

      if (rpcError) {
        setPasswordLoading(false);
        setNotice(
          "La contraseña cambió, pero no se pudo completar la autorización: " +
          rpcError.message
        );
        return;
      }
    }

    setNewPassword("");
    setConfirmPassword("");
    setRecoveryMode(false);
    setPasswordLoading(false);

    window.history.replaceState(
      {},
      document.title,
      window.location.pathname
    );

    setNotice(t.passwordUpdated);

    await loadProfile();
  }

  // Cambio de correo: Supabase enviará la verificación
  async function changeOwnEmail(e) {
    e.preventDefault();

    const email = newEmail.trim().toLowerCase();

    if (!email || !email.includes("@")) {
      setNotice(t.invalidEmail);
      return;
    }

    setEmailLoading(true);

    const { error } = await supabase.auth.updateUser({
      email
    });

    setEmailLoading(false);

    if (error) {
      setNotice(`${t.emailError} ${error.message}`);
      return;
    }

    setNewEmail("");

    setNotice(
      "Solicitud enviada. Revisa el correo nuevo y completa la verificación de Supabase."
    );
  }

  // Cargar foto desde el dispositivo
  async function uploadProfilePhoto(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotice(t.photoInvalid);
      e.target.value = "";
      return;
    }

    if (file.size > MAX_PHOTO_SIZE) {
      setNotice(t.photoTooLarge);
      e.target.value = "";
      return;
    }

    if (!session?.user?.id) {
      setNotice(t.loginRequired);
      return;
    }

    setPhotoLoading(true);

    const extension = (
      file.name.split(".").pop() || "jpg"
    ).toLowerCase().replace(/[^a-z0-9]/g, "");

    const filePath = `${session.user.id}/avatar.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from(PHOTO_BUCKET)
      .upload(filePath, file, {
        upsert: true,
        contentType: file.type,
        cacheControl: "3600"
      });

    if (uploadError) {
      setPhotoLoading(false);
      setNotice(
        "No se pudo cargar la foto. Comprueba la configuración del almacenamiento: " +
        uploadError.message
      );
      e.target.value = "";
      return;
    }

    const { data: publicData } = supabase.storage
      .from(PHOTO_BUCKET)
      .getPublicUrl(filePath);

    const photoUrl =
      `${publicData.publicUrl}?v=${Date.now()}`;

    const { error: profileError } = await supabase.rpc(
      "update_my_profile",
      {
        p_full_name: profileName.trim() || userName,
        p_avatar_url: photoUrl
      }
    );

    setPhotoLoading(false);
    e.target.value = "";

    if (profileError) {
      setNotice(
        "La foto se cargó, pero no se pudo guardar en el perfil: " +
        profileError.message
      );
      return;
    }

    setProfile({
      ...profile,
      avatar_url: photoUrl,
      full_name: profileName.trim() || userName
    });

    setNotice(t.photoUpdated);
  }

  // Guardar nombre y foto en el perfil
  async function saveProfile() {
    const name = profileName.trim();

    if (!name) {
      setNotice(t.nameRequired);
      return;
    }

    setSavingProfile(true);

    const { error } = await supabase.rpc(
      "update_my_profile",
      {
        p_full_name: name,
        p_avatar_url: profile?.avatar_url || ""
      }
    );

    setSavingProfile(false);

    if (error) {
      setNotice(`${t.profileError} ${error.message}`);
      return;
    }

    setProfile({
      ...profile,
      full_name: name
    });

    setNotice(t.profileUpdated);
  }

  function num(value) {
    return value === "" || value === null
      ? null
      : Number(value);
  }

  async function save(e) {
    e.preventDefault();
    if (savingReport) return;
    setSavingReport(true);
    setNotice("");

    try {
      if (!session?.user?.id) {
        setNotice("Sua sessão expirou. Entre novamente antes de salvar o relatório.");
        return;
      }
const online = Number(form.miners_online || 0);
const offline = TOTAL_MINERS - online;

if (online > TOTAL_MINERS) {
  setNotice(
    "Error: las mineradoras em operação não podem superar as 1280 unidades."
  );
  return;
}

if (online < 0) {
  setNotice(t.minersNegative);
  return;
}

if (online > TOTAL_MINERS) {
  setNotice(
    "Error: las mineradoras em operação não podem superar as 1280 unidades."
  );
  return;
}

    if (!form.work_shift) {
      setNotice(t.selectWorkShift);
      return;
    }

    if (!form.report_date) {
      setNotice(t.selectOperationalDate);
      return;
    }

    const assignedNames = form.operator_assignments.map(item => item.name.trim().toLowerCase());
    if (form.operator_assignments.some(item => !item.name.trim())) {
      setNotice("Selecciona un operador para cada fila agregada.");
      return;
    }
    if (new Set(assignedNames).size !== assignedNames.length) {
      setNotice("No puedes seleccionar el mismo operador más de una vez en el informe.");
      return;
    }

    const containerOnline = Number(form.container_miners_online);

    if (form.container_miners_online === "" || !Number.isInteger(containerOnline) || containerOnline < 0 || containerOnline > TOTAL_CONTAINER_MINERS) {
      setNotice("Error: informe entre 0 e 300 mineradoras do container.");
      return;
    }

    if (online + offline > TOTAL_MINERS) {
      setNotice(
        "Error: las mineradoras operativas y offline no pueden superar las 1280 unidades."
      );
      return;
    }

    if (online < 0 || offline < 0) {
      setNotice(t.minersNegative);
      return;
    }

    if (form.generators_online === "") {
      setNotice("Selecciona la cantidad de geradores em operação.");
      return;
    }

    if (
      Number(form.generators_online) < 0 ||
      Number(form.generators_online) > 3
    ) {
      setNotice(t.generatorsLimit);
      return;
    }

    // Leituras inferiores são aceitas: indicam possível reinicialização/
    // substituição do medidor e o cálculo passa a considerar o novo ciclo.
    const currentMeterField = {
      A: "consumption_shift_a_kwh",
      B: "consumption_shift_b_kwh",
      C: "consumption_shift_c_kwh"
    }[form.work_shift];
    let currentMeterReading = num(form[currentMeterField]);
    const previousMeterReading = getPreviousValidMeterReading(
      reports,
      form.report_date,
      form.work_shift
    );
    // Um novo mês não significa, por si só, que o medidor foi reiniciado.
    // O reset só é confirmado quando a leitura cai em relação à leitura anterior
    // do mesmo mês operacional.
    // O operador também pode confirmar manualmente um reset mesmo quando
    // a nova leitura é maior que a leitura anterior (contador substituído/
    // reiniciado com outro valor de referência).
    let meterResetDetected = Boolean(form.meter_reset_detected) || (
      currentMeterReading !== null &&
      previousMeterReading !== null &&
      currentMeterReading < previousMeterReading
    );

    // O ajuste manual representa somente o consumo ocorrido antes do reset
    // que ainda não foi registrado em nenhum relatório.
    let manualResetConsumption = null;

    // Planta totalmente parada: uma leitura digitada como zero significa
    // ausência de consumo, não uma reinicialização do medidor acumulado.
    const plantStopped =
      online === 0 &&
      num(form.power_mw) === 0;

    let carriedForwardStoppedMeter = false;

    if (
      currentMeterReading === 0 &&
      previousMeterReading !== null &&
      previousMeterReading > 0 &&
      plantStopped
    ) {
      const confirmStoppedReset = window.confirm(
        "A planta está parada e a leitura informada é 0 kWh.\\n\\nO medidor foi realmente reiniciado/substituído?\\n\\nOK = registrar reset e informar o consumo manual.\\nCancelar = manter a leitura anterior, sem consumo adicional."
      );
      if (confirmStoppedReset) {
        meterResetDetected = true;
      } else {
        currentMeterReading = previousMeterReading;
        carriedForwardStoppedMeter = true;
      }
    }

    if (meterResetDetected) {
      const enteredResetReading = window.prompt(
        "CONTADOR REINICIADO\n\nInforme a nova leitura de referência do medidor (kWh).",
        String(currentMeterReading)
      );
      if (enteredResetReading === null) {
        setNotice("Salvamento cancelado. Confirme a nova leitura do contador.");
        return;
      }
      const normalizedResetReading = enteredResetReading.trim()
        .replace(/\.(?=\d{3}(?:\D|$))/g, "")
        .replace(",", ".");
      const confirmedResetReading = Number(normalizedResetReading);
      if (normalizedResetReading === "" || !Number.isFinite(confirmedResetReading) || confirmedResetReading < 0) {
        setNotice("Leitura inválida. Informe um valor numérico igual ou maior que zero.");
        return;
      }

      const enteredManualConsumption = window.prompt(
        "AJUSTE MANUAL DO RESET\n\nInforme o consumo (kWh) ocorrido antes do reset que ainda NÃO foi contabilizado. Digite 0 se todo o consumo anterior já estiver registrado.",
        "0"
      );
      if (enteredManualConsumption === null) {
        setNotice("Salvamento cancelado. Informe o ajuste manual ou digite 0.");
        return;
      }
      const normalizedManualConsumption = enteredManualConsumption.trim()
        .replace(/\.(?=\d{3}(?:\D|$))/g, "")
        .replace(",", ".");
      const confirmedManualConsumption = Number(normalizedManualConsumption);
      if (normalizedManualConsumption === "" || !Number.isFinite(confirmedManualConsumption) || confirmedManualConsumption < 0) {
        setNotice("Consumo manual inválido. Informe um valor numérico igual ou maior que zero.");
        return;
      }

      currentMeterReading = confirmedResetReading;
      manualResetConsumption = confirmedManualConsumption;
    }

    const meterReadingsToSave = {
      consumption_shift_a_kwh: num(form.consumption_shift_a_kwh),
      consumption_shift_b_kwh: num(form.consumption_shift_b_kwh),
      consumption_shift_c_kwh: num(form.consumption_shift_c_kwh)
    };
    meterReadingsToSave[currentMeterField] = currentMeterReading;

    const payload = {
      report_date: form.report_date,
      work_shift: form.work_shift,
      created_by: session.user.id,
      operators: form.operator_assignments.map(item => item.name).join(", "),
      day_off: "No",
      operator_assignments: form.operator_assignments.map(item => ({ ...item })),
      hashrate_ph: num(form.hashrate),
      miners_online: num(form.miners_online),
      miners_offline: offline,
      availability_pct: num(availability),
      container_miners_online: containerOnline,
      container_availability_pct: Number(((containerOnline / TOTAL_CONTAINER_MINERS) * 100).toFixed(2)),
      power_mw: num(form.power_mw),
     month_consumption_kwh: monthlyConsumptionPreview,
      meter_reset_detected: meterResetDetected || Boolean(form.meter_reset_detected),
      meter_reset_estimated_kwh: meterResetDetected
        ? manualResetConsumption
        : (form.meter_reset_detected ? num(form.meter_reset_estimated_kwh) : null),
      meter_reset_previous_reading: meterResetDetected
        ? previousMeterReading
        : (form.meter_reset_previous_reading === "" ? null : num(form.meter_reset_previous_reading)),
      meter_reset_base_reading: meterResetDetected
        ? currentMeterReading
        : (form.meter_reset_base_reading === "" ? null : num(form.meter_reset_base_reading)),

// Consumo de energia por turno
consumption_shift_a_kwh: meterReadingsToSave.consumption_shift_a_kwh,
consumption_shift_b_kwh: meterReadingsToSave.consumption_shift_b_kwh,
consumption_shift_c_kwh: meterReadingsToSave.consumption_shift_c_kwh,

generators_running: num(form.generators_online),
occurrences: form.incidents,
maintenance: form.maintenance,
next_shift_pending: form.next_shift_pending,
supervisor_instructions: form.supervisor_guidance
};
    let result;

    if (editing) {
      const reportToEdit = reports.find(r => r.id === editing);

      if (
        !reportToEdit ||
        (!isAdmin && reportToEdit.created_by !== session.user.id)
      ) {
        setNotice(t.noEditPermission);
        return;
      }

      const { created_by, ...updatePayload } = payload;

      let updateQuery = supabase
        .from("daily_reports")
        .update(updatePayload)
        .eq("id", editing);

      if (!isAdmin) {
        updateQuery = updateQuery.eq(
          "created_by",
          session.user.id
        );
      }

      result = await updateQuery.select().single();
    } else {
      result = await supabase
        .from("daily_reports")
        .insert(payload)
        .select()
        .single();
    }

    
if (result.error) {
  setNotice(result.error.message);
  return;
}

// Completar as leituras A e B quando o turno C for salvo
let completionError = null;

if (form.work_shift === "C") {
  const { error } = await supabase.rpc(
    "complete_missing_shift_consumptions",
    {
      p_report_date: form.report_date,
      p_consumption_shift_a_kwh:
        num(form.consumption_shift_a_kwh),
      p_consumption_shift_b_kwh:
        num(form.consumption_shift_b_kwh)
    }
  );

  completionError = error;
}


// Calcular o acumulado atualizado do mês
const reportMonth = form.report_date.slice(0, 7);

const [year, month] = reportMonth.split("-").map(Number);

const lastDay = `${reportMonth}-${String(
  new Date(year, month, 0).getDate()
).padStart(2, "0")}`;

const { data: monthReports, error: monthError } = await supabase
  .from("daily_reports")
  .select("*")
  .lte("report_date", lastDay);

let finalReport = result.data;
let monthlyError = monthError;

if (!monthError) {
  const meterResult = calculateMeterConsumption(
    monthReports || [],
    reportMonth
  );

  const monthlyTotal = meterResult.monthlyTotal;

  const { data: updatedReport, error: updateMonthlyError } =
    await supabase
      .from("daily_reports")
      .update({
        month_consumption_kwh: monthlyTotal
      })
      .eq("id", result.data.id)
      .select()
      .single();

  if (updateMonthlyError) {
    monthlyError = updateMonthlyError;
  } else {
    finalReport = updatedReport;
  }
}

setSavedReport(finalReport);
setForm(createBlankForm());
setEditing(null);

await loadReports();

if (completionError || monthlyError) {
  setNotice(
    "Informe guardado, mas houve um problema ao atualizar os consumos: " +
    (completionError?.message || monthlyError?.message)
  );
} else {
  setNotice(
    carriedForwardStoppedMeter
      ? `Informe guardado. Planta parada: leitura acumulada mantida em ${previousMeterReading.toLocaleString("pt-BR")} kWh e consumo adicional do turno igual a 0 kWh. Consumo mensal preservado.`
      : meterResetDetected
        ? `Informe guardado. CONTADOR REINICIADO: ${currentMeterReading.toLocaleString("pt-BR")} kWh definido como nova referência. Consumo do novo ciclo iniciado em 0 kWh.`
        : "Informe guardado correctamente. Consumo mensual actualizado."
  );
}

} catch (error) {
      console.error("Erro inesperado ao salvar relatório:", error);
      setNotice("Não foi possível concluir o salvamento: " + (error?.message || "erro inesperado. Verifique sua conexão e tente novamente."));
    } finally {
      setSavingReport(false);
    }

} // FIN DE LA FUNCIÓN save(e)

// Cambio de estado de operador
async function statusChange(id, status) { 
  if (!isAdmin) {
      setNotice(t.noPasswordPermission);
      return;
    }

    const { error } = await supabase.rpc(
      "set_operator_status",
      {
        target_user_id: id,
        new_status: status
      }
    );

    if (error) {
      setNotice(error.message);
    } else {
      setNotice(t.statusUpdated);
      await loadUsers();
    }
  }

  // Asignar contraseña temporal a un operador mediante la Edge Function.
  // La función del servidor verifica que quien realiza la operación sea el admin.
  async function assignTemporaryPassword(id) {
    if (!isAdmin) {
      setNotice(t.noPasswordPermission);
      return;
    }

    if (temporaryPassword.length < 12) {
      setNotice(t.tempPasswordMin);
      return;
    }

    if (new TextEncoder().encode(temporaryPassword).length > 72) {
      setNotice(t.tempPasswordMax);
      return;
    }

    const confirmed = window.confirm(
      "¿Confirmas asignar esta contraseña temporal? El operador deberá crear una contraseña nueva antes de utilizar el sistema."
    );

    if (!confirmed) return;

    setTemporaryPasswordLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke(
        "admin-manage-user",
        {
          body: {
            action: "set_temp_password",
            targetUserId: id,
            temporaryPassword
          }
        }
      );

      if (error) {
        setNotice(
          "No se pudo asignar la contraseña temporal: " + error.message
        );
        return;
      }

      if (!data?.success) {
        setNotice(
          data?.message || "La función no pudo completar la operación."
        );
        return;
      }

      setTemporaryPassword("");
      setTemporaryPasswordUser("");
      setNotice(
        data.message ||
        "Contraseña temporal asignada correctamente."
      );

      await loadUsers();
    } catch (error) {
      setNotice(
        "Error al comunicarse con la función administrativa: " +
        (error?.message || "Error desconocido")
      );
    } finally {
      setTemporaryPasswordLoading(false);
    }
  }

  function edit(r) {
    const canEdit =
      isAdmin || r.created_by === session.user.id;

    if (!canEdit) {
      setNotice(t.noEditPermission);
      return;
    }

    setEditing(r.id);

    const dayOff = r.day_off || "";
    const oldType = dayOff.toLowerCase();
const reportA = reports.find(
  item =>
    item.report_date === r.report_date &&
    item.work_shift === "A"
);

const reportB = reports.find(
  item =>
    item.report_date === r.report_date &&
    item.work_shift === "B"
);

const consumptionA =
  reportA?.consumption_shift_a_kwh ??
  (
    r.work_shift === "A" || r.work_shift === "C"
      ? r.consumption_shift_a_kwh
      : ""
  );

const consumptionB =
  reportB?.consumption_shift_b_kwh ??
  (
    r.work_shift === "B" || r.work_shift === "C"
      ? r.consumption_shift_b_kwh
      : ""
  );
    setForm({
      report_date: r.report_date,
      work_shift: r.work_shift || "",
      operator_assignments: Array.isArray(r.operator_assignments) && r.operator_assignments.length ? r.operator_assignments.map(item => ({ operator_id: item.operator_id || "", name: item.name || "", status: item.status || "operacion" })) : (r.operators ? String(r.operators).split(",").map(name => ({ operator_id: "", name: name.trim(), status: "operacion" })) : []),
      hashrate: r.hashrate_ph ?? "",
      miners_online: r.miners_online ?? "",
      miners_offline: r.miners_offline ?? "",
      container_miners_online: r.container_miners_online ?? "",
      container_availability: r.container_availability_pct ?? "",
      availability: r.availability_pct ?? "",
      power_mw: r.power_mw ?? "",
      monthly_kwh: r.month_consumption_kwh ?? "",
      // Consumo de energia por turno
consumption_shift_a_kwh: consumptionA ?? "",
consumption_shift_b_kwh: consumptionB ?? "",
consumption_shift_c_kwh: r.consumption_shift_c_kwh ?? "",
      meter_reset_detected: Boolean(r.meter_reset_detected),
      meter_reset_estimated_kwh: r.meter_reset_estimated_kwh ?? "",
      meter_reset_previous_reading: r.meter_reset_previous_reading ?? "",
      meter_reset_base_reading: r.meter_reset_base_reading ?? "",
      generators_online: r.generators_running ?? "",
      incidents: r.occurrences || "",
      maintenance: r.maintenance || "",
      next_shift_pending: r.next_shift_pending || "",
      supervisor_guidance: r.supervisor_instructions || ""
    });

    setActiveSection("home");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  async function deleteReport(r) {
    const canDelete =
      isAdmin || r.created_by === session.user.id;

    if (!canDelete) {
      setNotice(t.noDeletePermission);
      return;
    }

    const confirmed = window.confirm(
      `¿Deseas eliminar el informe del ${r.report_date}, turno ${r.work_shift || "-"}? Esta acción no se puede deshacer.`
    );

    if (!confirmed) return;

    let deleteQuery = supabase
      .from("daily_reports")
      .delete()
      .eq("id", r.id);

    if (!isAdmin) {
      deleteQuery = deleteQuery.eq(
        "created_by",
        session.user.id
      );
    }

    const { data, error } = await deleteQuery.select("id");

    if (error) {
      setNotice("No se pudo eliminar el informe: " + error.message);
      return;
    }

    if (!data || data.length === 0) {
      setNotice(
        "No se eliminó el informe. Verifica tus permisos o vuelve a iniciar sesión."
      );
      return;
    }

    // Recalcular o acumulado mensal após excluir o relatório.
    // A leitura removida deixa de participar do cálculo e o último total
    // passa a refletir somente os relatórios que continuam cadastrados.
    const reportMonth = r.report_date?.slice(0, 7);
    let recalculationError = null;

    if (reportMonth) {
      const [year, month] = reportMonth.split("-").map(Number);
      const monthStart = `${reportMonth}-01`;
      const monthEnd = `${reportMonth}-${String(new Date(year, month, 0).getDate()).padStart(2, "0")}`;

      const { data: remainingReports, error: reportsError } = await supabase
        .from("daily_reports")
        .select("*")
        .lte("report_date", monthEnd);

      if (reportsError) {
        recalculationError = reportsError;
      } else {
        const monthlyTotal = calculateMeterConsumption(
          remainingReports || [],
          reportMonth
        ).monthlyTotal;

        const { error: updateError } = await supabase
          .from("daily_reports")
          .update({ month_consumption_kwh: monthlyTotal })
          .gte("report_date", monthStart)
          .lte("report_date", monthEnd);

        if (updateError) recalculationError = updateError;
      }
    }

    if (editing === r.id) {
      setEditing(null);
      setForm(createBlankForm());
    }

    await loadReports();

    setNotice(
      recalculationError
        ? "Informe excluído, mas não foi possível atualizar o consumo mensal: " + recalculationError.message
        : t.reportDeleted + " Consumo mensal recalculado."
    );
  }

  function restText(value) {
    if (!value || value === "No") return t.noRest;

    if (value.includes("|")) {
      const parts = value.split("|");
      return `${parts[0]} — ${parts.slice(1).join("|")}`;
    }

    return value;
  }

  function reportCell(label, value, christmasMode) {
    return (
      <div style={{
        ...reportStyles.cell,
        ...(christmasMode ? reportStyles.christmasCell : {})
      }}>
        <span style={reportStyles.cellLabel}>{label}</span>
        <span style={reportStyles.cellValue}>
          {value === null || value === undefined || value === ""
            ? "-"
            : String(value)}
        </span>
      </div>
    );
  }

  function reportDetailCard(label, value, christmasMode, wide = false) {
    return (
      <div style={{
        ...reportStyles.detailCard,
        ...(christmasMode ? reportStyles.christmasDetailCard : {}),
        ...(wide ? reportStyles.detailCardWide : {})
      }}>
        <div style={{
          ...reportStyles.detailHeading,
          ...(christmasMode ? reportStyles.christmasDetailHeading : {})
        }}>
          {label}
        </div>
        <span style={reportStyles.detailValue}>
          {value === null || value === undefined || value === ""
            ? "-"
            : String(value)}
        </span>
      </div>
    );
  }

 
function calculateMeterConsumption(allReports, targetMonth) {
  const grouped = new Map();
  (allReports || []).forEach(report => {
    if (!report?.report_date) return;
    if (!grouped.has(report.report_date)) grouped.set(report.report_date, []);
    grouped.get(report.report_date).push(report);
  });

  const dates = [...grouped.keys()].sort();
  let lastReading = null;
  let activeMonth = null;
  let monthlyTotal = 0;
  let monthlyHasConsumption = false;
  const dailyResults = {};
  const recentValidDailyTotals = [];

  function getReading(rows, field, oldField) {
    for (const row of rows) {
      if (!row) continue;
      for (const value of [row[field], row[oldField]]) {
        if (value === null || value === undefined || value === "") continue;
        const number = Number(value);
        if (Number.isFinite(number) && number >= 0) return number;
      }
    }
    return null;
  }

  for (const date of dates) {
    const reportMonth = date.slice(0, 7);
    if (activeMonth !== reportMonth) {
      activeMonth = reportMonth;
      lastReading = null;
    }

    const dayReports = grouped.get(date);
    const reportA = dayReports.find(item => item.work_shift === "A");
    const reportB = dayReports.find(item => item.work_shift === "B");
    const reportC = dayReports.find(item => item.work_shift === "C");

    const readings = {
      A: getReading([reportA, reportC], "consumption_shift_a_kwh", "shift_a_consumption_kwh"),
      B: getReading([reportB, reportC], "consumption_shift_b_kwh", "shift_b_consumption_kwh"),
      C: getReading([reportC], "consumption_shift_c_kwh", "shift_c_consumption_kwh")
    };

    const daily = { A: null, B: null, C: null, total: 0, hasConsumption: false, estimated: false };

    for (const shift of ["A", "B", "C"]) {
      const reading = readings[shift];
      if (reading === null) continue;

      const sourceReport = ({ A: reportA, B: reportB, C: reportC })[shift];
      const explicitReset = Boolean(sourceReport?.meter_reset_detected);
      const reset = explicitReset || (lastReading !== null && reading < lastReading);

      // No reset, a leitura atual vira a nova base. O ajuste manual é
      // somado apenas uma vez como consumo ainda não contabilizado.
      if (reset) {
        const manualAdjustment = Number(sourceReport?.meter_reset_estimated_kwh || 0);
        const safeAdjustment = Number.isFinite(manualAdjustment) && manualAdjustment > 0
          ? manualAdjustment : 0;
        // Preservar os turnos já calculados antes do reset no mesmo dia.
        daily.total =
          (daily.A || 0) +
          (daily.B || 0) +
          (daily.C || 0) +
          safeAdjustment;
        daily.hasConsumption = true;
        daily.estimated = false;
        if (date.slice(0, 7) === targetMonth) {
          monthlyTotal = safeAdjustment;
          monthlyHasConsumption = true;
        }
        lastReading = reading;
        daily[shift] = safeAdjustment;
        continue;
      }

      // Primeira leitura do período: é a base, não um consumo.
      if (lastReading === null) {
        lastReading = reading;
        continue;
      }

      const consumption = Math.max(0, reading - lastReading);
      daily[shift] = consumption;
      daily.total += consumption;
      daily.hasConsumption = true;
      lastReading = reading;

      if (date.slice(0, 7) === targetMonth) {
        monthlyTotal += consumption;
        monthlyHasConsumption = true;
      }
    }

    dailyResults[date] = daily;
    if (daily.hasConsumption && !daily.estimated && Number.isFinite(daily.total) && daily.total >= 0) {
      recentValidDailyTotals.push(daily.total);
    }
  }

  return { dailyResults, monthlyTotal, monthlyHasConsumption };
}


function getPreviousValidMeterReading(allReports, targetDate, targetShift) {
  const shiftOrder = { A: 1, B: 2, C: 3 };
  const targetOrder = shiftOrder[targetShift] || 0;
  const events = [];

  (allReports || []).forEach(report => {
    if (!report?.report_date) return;

    const reportShift = report.work_shift;
    const reportOrder = shiftOrder[reportShift] || 0;
    const isBeforeTarget =
      report.report_date < targetDate ||
      (report.report_date === targetDate && reportOrder < targetOrder);

    if (!isBeforeTarget || report.report_date.slice(0, 7) !== targetDate.slice(0, 7)) return;

    const fields = [
      ["A", "consumption_shift_a_kwh", "shift_a_consumption_kwh"],
      ["B", "consumption_shift_b_kwh", "shift_b_consumption_kwh"],
      ["C", "consumption_shift_c_kwh", "shift_c_consumption_kwh"]
    ];

    fields.forEach(([shift, field, legacyField]) => {
      const raw = report[field] ?? report[legacyField];
      if (raw === null || raw === undefined || raw === "") return;
      const value = Number(raw);
      if (!Number.isFinite(value) || value < 0) return;
      events.push({ date: report.report_date, order: shiftOrder[shift], value });
    });

    // Relatórios antigos guardavam a leitura acumulada no campo mensal.
    const hasShiftReading = fields.some(([, field, legacyField]) =>
      report[field] !== null && report[field] !== undefined && report[field] !== "" ||
      report[legacyField] !== null && report[legacyField] !== undefined && report[legacyField] !== ""
    );
    if (!hasShiftReading && report.month_consumption_kwh !== null &&
        report.month_consumption_kwh !== undefined && report.month_consumption_kwh !== "") {
      const value = Number(report.month_consumption_kwh);
      if (Number.isFinite(value) && value >= 0 && reportOrder) {
        events.push({ date: report.report_date, order: reportOrder, value });
      }
    }
  });

  events.sort((a, b) =>
    a.date.localeCompare(b.date) || a.order - b.order
  );

  let lastValid = null;
  for (const event of events) {
    // A última leitura cronológica é a referência, mesmo quando menor:
    // uma queda indica reinicialização/troca do medidor.
    lastValid = event.value;
  }
  return lastValid;
}


function renderReport(r) {
  // O tema de Natal acompanha a data operacional do próprio relatório.
  // Assim, relatórios de dezembro mantêm o visual natalino mesmo quando
  // consultados em outro mês; de 1º a 31 de dezembro ele é ativado automaticamente.
  const reportDateForTheme = r?.report_date
    ? new Date(`${r.report_date}T12:00:00`)
    : null;
  const christmasMode = Boolean(
    reportDateForTheme &&
    !Number.isNaN(reportDateForTheme.getTime()) &&
    reportDateForTheme.getMonth() === 11
  );

  const online = Number(r.miners_online || 0);
  const offline = Number(r.miners_offline || 0);
  const availabilityPct =
    r.availability_pct == null ? 0 : Number(r.availability_pct);

  const containerOnline = Number(r.container_miners_online || 0);
  const containerPct =
    r.container_availability_pct == null
      ? (containerOnline / TOTAL_CONTAINER_MINERS) * 100
      : Number(r.container_availability_pct);

  const generators = Number(r.generators_running || 0);

 

  // Consumo real calculado pelas leituras acumuladas
  const reportMonth = r.report_date?.slice(0, 7);

  const meterResult = calculateMeterConsumption(
    reports,
    reportMonth
  );

  const dailyConsumption =
    meterResult.dailyResults[r.report_date] || {
      A: null,
      B: null,
      C: null,
      total: 0,
      hasConsumption: false
    };

  const consumptionA = dailyConsumption.A;
  const consumptionB = dailyConsumption.B;
  const consumptionC = dailyConsumption.C;

  const formatKwh = value =>
    value == null
      ? "-"
      : `${Number(value).toLocaleString("pt-BR", {
          maximumFractionDigits: 2
        })} kWh`;

  const consumptionValues = [
    consumptionA,
    consumptionB,
    consumptionC
  ];

  const allConsumptionsComplete =
    consumptionValues.every(value => value !== null);

  const dailyTotal = dailyConsumption.hasConsumption
    ? dailyConsumption.total
    : null;

  const dailyTotalLabel = dailyTotal !== null
    ? "CONSUMO REGISTRADO DO DIA"
    : "AGUARDANDO LEITURA";

  const dailyTotalMessage = r.meter_reset_detected
    ? "Contador reiniciado: nova leitura definida como referência do ciclo. Consumo iniciado em 0 kWh."
    : dailyTotal !== null
      ? "Soma das diferenças das leituras disponíveis."
      : "Aguardando uma nova leitura para calcular o consumo.";

  const monthlyTotal = meterResult.monthlyTotal;

  const monthlyHasConsumption =
    meterResult.monthlyHasConsumption;

  const kwh = monthlyHasConsumption
    ? `${monthlyTotal.toLocaleString("pt-BR", {
        maximumFractionDigits: 2
      })} kWh`
    : "-";

const colors = {
    green: "#07502f",
    darkGreen: "#06472d",
    middleGreen: "#08703f",
    gold: "#bd984c",
    lightGold: "#f8f1df",
    lightGreen: "#edf6e9",
    text: "#23382c",
    muted: "#64746a",
    border: christmasMode ? "#c7aa6a" : "#d5e1d8",
    red: "#9b3038"
  };

  const panel = (title, content, icon = "") => (
    <section
      style={{
        border: "1px solid #dce6df",
        borderRadius: 12,
        overflow: "hidden",
        background: "#fff",
        minWidth: 0,
        boxShadow: "0 4px 14px rgba(16,65,42,.065)"
      }}
    >
      <div
        style={{
          background: "linear-gradient(110deg,#073f2a 0%,#087044 100%)",
          color: "#fff",
          padding: "10px 13px",
          fontWeight: 850,
          fontSize: 12,
          letterSpacing: ".35px",
          display: "flex",
          alignItems: "center",
          gap: 10,
          minHeight: 42,
          borderBottom: "2px solid #c4a15a"
        }}
      >
        <span style={{
          width: 27,
          height: 27,
          flex: "0 0 27px",
          display: "grid",
          placeItems: "center",
          borderRadius: 8,
          background: "rgba(255,255,255,.14)",
          fontSize: 16
        }}>{icon}</span>
        {title}
      </div>

      <div style={{ padding: 12 }}>
        {content}
      </div>
    </section>
  );

  const metric = (label, value, icon, color = colors.green, wide = false) => (
    <div
      style={{
        border: "1px solid #dce7df",
        borderTop: `3px solid ${color}`,
        borderRadius: 11,
        padding: "11px 8px 10px",
        textAlign: "center",
        background: "linear-gradient(180deg,#ffffff 0%,#f7faf8 100%)",
        minWidth: 0,
        gridColumn: "auto",
        boxShadow: "0 3px 9px rgba(22,64,42,.045)"
      }}
    >
      <div style={{ fontSize: 19, lineHeight: 1, marginBottom: 7 }}>
        {icon}
      </div>

      <div
        style={{
          fontSize: 9,
          fontWeight: 850,
          lineHeight: 1.25,
          minHeight: 23,
          color: "#65766b",
          textTransform: "uppercase",
          letterSpacing: ".35px"
        }}
      >
        {label}
      </div>

      <div
        style={{
          color,
          fontSize: "clamp(15px,1.9vw,20px)",
          fontWeight: 900,
          overflowWrap: "anywhere",
          marginTop: 5,
          lineHeight: 1.15
        }}
      >
        {value ?? "-"}
      </div>
    </div>
  );

  const line = (label, value) => (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: 10,
        padding: "8px 2px",
        borderBottom: "1px solid #e7ece7",
        fontSize: 13
      }}
    >
      <strong style={{ color: colors.text }}>
        {label}
      </strong>

      <span
        style={{
          textAlign: "right",
          fontWeight: 700,
          color: colors.green,
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere"
        }}
      >
        {value || "-"}
      </span>
    </div>
  );

  const details = [
    [t.incidentsLabel, r.occurrences, "⚠️"],
    [t.maintenanceLabel, r.maintenance, "🔧"],
    [t.pendingLabel, r.next_shift_pending, "🕒"]
  ];

  const containerPhoto = r.container_photo_url || null;

  const generatorItems = Array.from(
    { length: 3 },
    (_, index) => index < generators
  );

  return (
    <div
      id={`report-${r.id}`}
      key={r.id}
      className="operational-report"
      style={{
        ...reportStyles.container,
        ...(christmasMode ? reportStyles.christmasContainer : {}),
        boxSizing: "border-box",
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        margin: "0 auto",
        padding: "clamp(7px,1.2vw,13px)",
        background: christmasMode
          ? "linear-gradient(180deg,#fffdf5 0%,#ffffff 15%,#ffffff 85%,#fffdf5 100%)"
          : "#fff",
        color: colors.text,
        border: christmasMode
          ? `5px double ${colors.gold}`
          : "1px solid #d5e1d8",
        borderRadius: 14,
        boxShadow: "0 5px 20px rgba(0,0,0,.07)"
      }}
    >
      {christmasMode && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            flexWrap: "wrap",
            minHeight: 34,
            margin: "-2px 0 10px",
            padding: "5px 8px",
            borderRadius: 8,
            color: "#9b3038",
            background: "linear-gradient(90deg,rgba(255,255,255,0),#f8f0dc 18%,#fffaf0 50%,#f8f0dc 82%,rgba(255,255,255,0))",
            borderTop: "1px solid #d7bd7d",
            borderBottom: "1px solid #d7bd7d",
            fontSize: "clamp(16px,2.7vw,23px)",
            letterSpacing: 2,
            lineHeight: 1.2
          }}
        >
          <span>🎄</span><span>✨</span><span>🎀</span>
          <strong style={{ fontSize: 11, letterSpacing: 1.2, color: "#155637" }}>
            BOAS FESTAS · ADECOAGRO MINING CLOUD
          </strong>
          <span>🎀</span><span>✨</span><span>🎄</span>
        </div>
      )}


      <style>{`
        .operational-report, .operational-report * { box-sizing: border-box; }
        .operational-report {
          width:100% !important;
          max-width:100% !important;
          min-width:0 !important;
          overflow:hidden;
          font-size:clamp(12px,1.05vw,15px);
        }
        .report-metrics-grid > * { min-width:0; }
        .operational-report img { max-width:100%; }
        .operational-report section { min-width:0; }
        @media (max-width: 640px) {
          .operational-report {
            width:100% !important;
            padding:clamp(9px,3vw,14px) !important;
            border-radius:10px !important;
            font-size:14px !important;
            line-height:1.4 !important;
          }
          .operational-report header {
            grid-template-columns:minmax(0,1fr) minmax(0,1fr) !important;
            gap:9px !important;
            padding-bottom:11px !important;
          }
          .operational-report header > div:first-child { grid-column:1 / -1; }
          .operational-report header > div { min-width:0; }
          .report-metrics-grid {
            grid-template-columns:repeat(2,minmax(0,1fr)) !important;
            gap:9px !important;
          }
          .report-metrics-grid > * { min-height:94px; padding:12px 9px !important; }
          .report-panels-grid {
            grid-template-columns:minmax(0,1fr) !important;
            gap:10px !important;
          }
          .container-summary-grid {
            grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr) !important;
            gap:9px !important;
          }
          .operational-report section { min-width:0; }
          .operational-report p,
          .operational-report li,
          .operational-report footer { font-size:12px; line-height:1.5; }
        }
        @media (min-width: 641px) and (max-width: 1024px) {
          .operational-report { padding:clamp(14px,2vw,22px) !important; }
          .report-panels-grid { grid-template-columns:repeat(2,minmax(0,1fr)) !important; gap:12px !important; }
          .report-metrics-grid { grid-template-columns:repeat(3,minmax(0,1fr)) !important; gap:10px !important; }
        }
        @media (min-width: 1025px) {
          .operational-report { padding:24px !important; }
          .report-panels-grid { grid-template-columns:repeat(2,minmax(0,1fr)) !important; gap:14px !important; }
          .report-metrics-grid { grid-template-columns:repeat(5,minmax(0,1fr)) !important; gap:12px !important; }
        }
        @media (max-width: 360px) {
          .operational-report { padding:8px !important; }
          .report-metrics-grid > * { padding:9px 6px !important; }
          .container-summary-grid { grid-template-columns:1fr !important; }
        }
      `}</style>

      {/* CABEÇALHO INSTITUCIONAL — COMPACTO E RESPONSIVO */}
      <header
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0,1.15fr) minmax(0,1fr) minmax(110px,.7fr)",
          alignItems: "center",
          gap: 8,
          padding: "6px 2px 9px",
          borderBottom: `2px solid ${colors.gold}`,
          background: christmasMode
            ? "linear-gradient(180deg,#fffaf0 0%,#ffffff 100%)"
            : "transparent",
          borderRadius: christmasMode ? "9px 9px 0 0" : 0
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            minWidth: 0
          }}
        >
          <img
            src={LOGO}
            alt="ADECOAGRO"
            crossOrigin="anonymous"
            style={{
              width: "clamp(42px, 6vw, 66px)",
              height: "clamp(40px, 6vw, 58px)",
              objectFit: "contain",
              flex: "0 0 clamp(42px, 6vw, 66px)"
            }}
          />
          <div style={{ minWidth: 0 }}>
            <div style={{
              fontSize: "clamp(15px,1.8vw,20px)",
              fontWeight: 900,
              color: colors.green,
              lineHeight: 1.05,
              letterSpacing: ".2px"
            }}>
              ADECOAGRO
            </div>
            <div style={{
              fontSize: "clamp(12px,1.7vw,15px)",
              fontWeight: 900,
              color: colors.darkGreen,
              letterSpacing: ".8px",
              marginTop: 3
            }}>
              MINING CLOUD
            </div>
            <div style={{
              fontSize: 9,
              color: colors.muted,
              fontWeight: 800,
              letterSpacing: ".45px",
              marginTop: 4
            }}>
              ENERGIA EM CRESCIMENTO
            </div>
          </div>
        </div>

        <div
          style={{
            minWidth: 0,
            justifySelf: "stretch",
            alignSelf: "center",
            boxSizing: "border-box",
            background: "linear-gradient(110deg,#06472d,#08703f)",
            color: "#fff",
            borderRadius: 10,
            padding: "7px 9px",
            borderBottom: `2px solid ${colors.gold}`,
            boxShadow: "0 3px 9px rgba(0,55,30,.12)"
          }}
        >
          <div style={{
            fontSize: "clamp(14px,1.8vw,19px)",
            fontWeight: 900,
            lineHeight: 1.2,
            overflowWrap: "anywhere"
          }}>
            📊 {t.reportSubtitle || "Relatório Diário Operacional"}
          </div>
          <div style={{
            fontSize: 10,
            fontStyle: "italic",
            fontWeight: 600,
            marginTop: 5,
            opacity: .92
          }}>
            Controle e acompanhamento operacional
          </div>
        </div>

        <div
          style={{
            boxSizing: "border-box",
            background: colors.lightGreen,
            border: `1px solid ${colors.border}`,
            borderRadius: 10,
            padding: "6px 8px",
            minWidth: 0,
            width: "100%",
            color: colors.text,
            justifySelf: "stretch"
          }}
        >
          <div style={{ fontSize: 10, fontWeight: 800 }}>
            ▦ {t.dateLabel}
          </div>
          <strong style={{
            display: "block",
            fontSize: 16,
            lineHeight: 1.25,
            overflowWrap: "anywhere"
          }}>
            {r.report_date || "-"}
          </strong>
          <div style={{ marginTop: 5, fontSize: 11, whiteSpace: "normal", overflowWrap: "anywhere" }}>
            🌙 {t.shift}: <strong>{r.work_shift || "-"}</strong>
          </div>
        </div>
      </header>
      {r.meter_reset_detected && (
        <div style={{
          marginTop: 12,
          padding: "11px 14px",
          border: "1px solid #c99b45",
          borderLeft: "5px solid #b8872d",
          borderRadius: 9,
          background: "#fff8e8",
          color: "#654719",
          display: "flex",
          alignItems: "center",
          gap: 10,
          flexWrap: "wrap"
        }}>
          <strong style={{ fontSize: 12, letterSpacing: ".3px" }}>↻ CONTADOR REINICIADO</strong>
          <span style={{ fontSize: 12 }}>Nova leitura de referência: {Number(r.meter_reset_base_reading ?? 0).toLocaleString("pt-BR")} kWh. Consumo deste novo ciclo iniciado em 0 kWh.</span>
        </div>
      )}
      {/* OPERADORES DO TURNO */}
      <section
        style={{
          marginTop: 8,
          marginBottom: 8,
          padding: "10px 13px",
          border: "1px solid #d9e6dc",
          borderLeft: "4px solid #087044",
          borderRadius: 10,
          background: "linear-gradient(100deg,#f1f7f2,#fbfdfb)",
          boxShadow: "0 3px 9px rgba(16,65,42,.045)"
        }}
      >
        <div
          style={{
            color: colors.darkGreen,
            fontSize: 12,
            fontWeight: 900,
            letterSpacing: ".55px",
            marginBottom: 8,
            textTransform: "uppercase"
          }}
        >
          👷 OPERADORES DO TURNO
        </div>

        <div
          style={{
            color: colors.text,
            fontSize: 13,
            fontWeight: 700,
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
            lineHeight: 1.6
          }}
        >
          {Array.isArray(r.operator_assignments) && r.operator_assignments.length ? r.operator_assignments.map(item => item.name + " — " + operatorStatusLabel(item.status)).join(" · ") : (Array.isArray(r.operators) ? r.operators.join(", ") : (r.operators || "Não informado"))}
        </div>
      </section>

      {/* INDICADORES OPERACIONAIS */}

      <div style={{ marginTop: 9 }}>
        <div
          style={{
            color: colors.green,
            fontSize: 12,
            fontWeight: 900,
            marginBottom: 10,
            letterSpacing: ".65px",
            padding: "0 0 7px",
            borderBottom: "1px solid #dce7df"
          }}
        >
          INDICADORES OPERACIONAIS
        </div>

        <div
          className="report-metrics-grid"
          style={{
            display: "grid",
          gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
            gap: 8
          }}
        >
          {metric(
            t.onlineLabel,
            online.toLocaleString("pt-BR"),
            "👷",
            "#087b32"
          )}

          {metric(
            t.offlineLabel,
            offline.toLocaleString("pt-BR"),
            "🧑‍🔧",
            "#174c70"
          )}

          {metric(
            t.availabilityLabel,
            `${availabilityPct.toFixed(1).replace(".", ",")}%`,
            "✔️",
            "#07852f"
          )}

          {metric(
            t.powerLabel,
            r.power_mw == null ? "-" : `${r.power_mw} MW`,
            "⚡",
            "#174c35"
          )}

          {metric(
            t.monthLabel,
            kwh,
            "▦",
            "#075f50"
          )}
        </div>
      </div>

      {/* CONTAINER, ENERGIA E GERADORES */}

      <div
        className="report-panels-grid"
        style={{
          display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: 7,
          marginTop: 9
        }}
      >
        {panel(
          "Mineradoras Container",
          <div>
            <div
              className="container-summary-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(0,.9fr) minmax(0,1.1fr)",
                gap: 7,
                alignItems: "center"
              }}
            >
              <div
                style={{
                  background: "linear-gradient(145deg,#e7f4ff,#f7fbff)",
                  border: "1px solid #d5e3ec",
                  borderRadius: 10,
                  minHeight: 88,
                  display: "grid",
                  placeItems: "center",
                  overflow: "hidden"
                }}
              >
                {containerPhoto ? (
                  <img
                    src={containerPhoto}
                    alt="Container de mineradoras"
                    crossOrigin="anonymous"
                    style={{
                      width: "100%",
                      height: 92,
                      objectFit: "cover",
                      borderRadius: 9
                    }}
                  />
                ) : (
                  <span style={{ fontSize: 38 }}>🏭</span>
                )}
              </div>

              <div>
                <div style={{ fontSize: 11, fontWeight: 800 }}>
                  MINERADORAS ONLINE
                </div>

                <div
                  style={{
                    fontSize: "clamp(23px,3vw,29px)",
                    fontWeight: 900,
                    color: colors.green,
                    marginTop: 3
                  }}
                >
                  {containerOnline}
                  <span style={{ fontSize: 14, color: colors.text }}>
                    {" "}/ {TOTAL_CONTAINER_MINERS}
                  </span>
                </div>

                <div
                  style={{
                    height: 1,
                    background: "#d8e3da",
                    margin: "9px 0"
                  }}
                />

                <div style={{ fontSize: 11, fontWeight: 800 }}>
                  DISPONIBILIDADE
                </div>

                <div
                  style={{
                    fontSize: 25,
                    fontWeight: 900,
                    color: "#07852f"
                  }}
                >
                  {containerPct.toFixed(1).replace(".", ",")}%
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: 7,
                height: 6,
                background: "#e5ece6",
                borderRadius: 20,
                overflow: "hidden"
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${Math.max(0, Math.min(100, containerPct))}%`,
                  background: "linear-gradient(90deg,#08703f,#72b94c)",
                  borderRadius: 20
                }}
              />
            </div>
          </div>,
          "🏭"
        )}

        {panel(
          "Consumo de Energia",
          <div>
            {line("Consumo registrado no mês", kwh)}
            {line("Consumo - Turno A", formatKwh(consumptionA))}
            {line("Consumo - Turno B", formatKwh(consumptionB))}
            {line("Consumo - Turno C", formatKwh(consumptionC))}

            {r.work_shift === "C" && dailyTotal != null && (
              <div
                style={{
                  marginTop: 12,
                  padding: 12,
                  borderRadius: 10,
                  background: christmasMode
                    ? "linear-gradient(110deg,#edf6e9,#fff8e7)"
                    : "#e7f5d7",
                  border: `1px solid ${colors.border}`,
                  textAlign: "center"
                }}
              >
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 900,
                    color: colors.green,
                    letterSpacing: ".5px"
                  }}
                >
                  CONSUMO TOTAL DO DIA
                </div>

                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 900,
                    color: colors.green,
                    marginTop: 3
                  }}
                >
                  {formatKwh(dailyTotal)}
                </div>
              </div>
            )}
          </div>,
          "⚡"
        )}

        {panel(
          "Geradores",
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-around",
                gap: 5,
                padding: "7px 0 13px"
              }}
            >
              {generatorItems.map((active, index) => (
                <div
                  key={index}
                  style={{
                    flex: 1,
                    textAlign: "center",
                    borderRadius: 9,
                    padding: "9px 3px",
                    background: active ? "#e7f5d7" : "#f0f1ef",
                    border: `1px solid ${active ? "#9bbd8e" : "#d9ded9"}`
                  }}
                >
                  <div style={{ fontSize: 26 }}>
                    ⚙️
                  </div>

                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 900,
                      marginTop: 4,
                      color: active ? colors.green : colors.muted
                    }}
                  >
                    GERADOR {index + 1}
                  </div>

                  <div
                    style={{
                      fontSize: 9,
                      fontWeight: 800,
                      marginTop: 3,
                      color: active ? "#087b32" : "#8a8f8b"
                    }}
                  >
                    {active ? "EM OPERAÇÃO" : "NÃO OPERANDO"}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                background: colors.lightGreen,
                borderRadius: 10,
                padding: 11,
                textAlign: "center",
                border: `1px solid ${colors.border}`
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 800 }}>
                TOTAL INFORMADO EM OPERAÇÃO
              </div>

              <div
                style={{
                  fontSize: 29,
                  fontWeight: 900,
                  color: colors.green
                }}
              >
                {generators}/3
              </div>

              <div style={{ fontSize: 15, fontWeight: 900 }}>
                {(generators / 3 * 100).toFixed(1).replace(".", ",")}%
              </div>
            </div>

            <div
              style={{
                fontSize: 10,
                color: colors.muted,
                marginTop: 8,
                textAlign: "center"
              }}
            >
              Representação da quantidade total informada no relatório.
            </div>
          </div>,
          "⚙️"
        )}

        {panel(
          "Ocorrências e Manutenção",
          <div>
            {details.map(([label, value, icon]) => (
              <div
                key={label}
                style={{
                  padding: "9px 2px",
                  borderBottom: "1px solid #e4e8e4"
                }}
              >
                <strong style={{ fontSize: 12 }}>
                  {icon} {label}
                </strong>

                <div
                  style={{
                    fontSize: 12,
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                    marginTop: 5,
                    color: colors.text
                  }}
                >
                  {value || "-"}
                </div>
              </div>
            ))}
          </div>,
          "⚠️"
        )}
      </div>

      {/* INSTRUCOES DA SUPERVISAO */}

      <div style={{ marginTop: 13 }}>
        {panel(
          "Instruções da Supervisão",
          <div
            style={{
              background: christmasMode ? "#f5f8ed" : "#edf7e4",
              borderRadius: 10,
              padding: 14,
              display: "flex",
              gap: 12,
              alignItems: "flex-start",
              border: "1px solid #e0e9d9"
            }}
          >
            <span style={{ fontSize: 27 }}>📢</span>

            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
                lineHeight: 1.6
              }}
            >
              {r.supervisor_instructions || "-"}
            </div>
          </div>,
          "📋"
        )}
      </div>

      {/* RODAPE INSTITUCIONAL */}

      <footer
        style={{
          textAlign: "center",
          marginTop: 17,
          paddingTop: 12,
          borderTop: christmasMode ? `3px double ${colors.gold}` : `2px solid ${colors.gold}`,
          color: christmasMode ? colors.red : "#718078",
          fontSize: 10,
          fontWeight: 800,
          paddingBottom: christmasMode ? 5 : 0
        }}
      >
        {christmasMode ? (
          <>
            <div
              style={{
                fontSize: 27,
                fontStyle: "italic",
                fontFamily: "Georgia,serif",
                color: colors.green
              }}
            >
              Feliz Natal!
            </div>

            <div
              style={{
                fontSize: 11,
                fontStyle: "italic",
                fontWeight: 600,
                margin: "5px 0 10px",
                color: colors.text
              }}
            >
              Que a magia do Natal renove nossas energias para um futuro ainda mais forte.
            </div>

            🎁 ADECOAGRO · ENERGIA EM CRESCIMENTO 🎄
          </>
        ) : (
          t.footer
        )}
      </footer>

      {christmasMode && (
        <div
          style={{
            textAlign: "center",
            fontSize: 19,
            marginTop: 9,
            letterSpacing: 3
          }}
        >
          🎄 ✨ 🎁 ✨ 🎄
        </div>
      )}
    </div>
  );
}


async function captureReportJpg(r, options = {}) {
  if (!r?.id) {
    throw new Error("No se identificó el informe.");
  }

  await new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))
  );

  const node =
    document.getElementById(`saved-report-capture-${r.id}`) ||
    document.getElementById(`report-${r.id}`);

  if (!node) {
    throw new Error("No se encontró el informe para capturar.");
  }

  if (document.fonts?.ready) await document.fonts.ready;

  await Promise.all(
    Array.from(node.querySelectorAll("img")).map(img =>
      img.decode ? img.decode().catch(() => {}) : Promise.resolve()
    )
  );

  await new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))
  );

  const originalStyle = node.getAttribute("style");
  const reportContent = node.querySelector(".operational-report");
  const originalReportStyle = reportContent?.getAttribute("style") ?? null;
  const responsiveNodes = Array.from(node.querySelectorAll(
    ".report-metrics-grid, .report-panels-grid, .container-summary-grid, .operational-report header"
  )).map(element => ({ element, style: element.getAttribute("style") }));
  const compactStyle = document.createElement("style");
  compactStyle.textContent = `
    .operational-report { padding: 7px !important; font-size: 9px !important; line-height: 1.12 !important; }
    .operational-report header { gap: 4px !important; padding: 2px 0 5px !important; }
    .operational-report header > div:first-child img { width: 30px !important; height: 30px !important; flex-basis: 30px !important; }
    .operational-report header > div:first-child { gap: 5px !important; }
    .operational-report header > div:nth-child(2) { padding: 4px 5px !important; border-radius: 5px !important; }
    .operational-report header > div:nth-child(3) { padding: 4px 5px !important; border-radius: 5px !important; }
    .operational-report header > div:nth-child(2) div:first-child { font-size: 9px !important; }
    .operational-report header > div:nth-child(2) div:nth-child(2) { display:none !important; }
    .operational-report header > div:nth-child(3) strong { font-size: 11px !important; }
    .operational-report section { margin-top: 3px !important; margin-bottom: 3px !important; }
    .operational-report section[style] { padding: 4px 6px !important; border-radius: 5px !important; }
    .operational-report section > div:first-child { font-size: 8px !important; margin-bottom: 3px !important; }
    .operational-report section > div:nth-child(2) { font-size: 8px !important; line-height: 1.15 !important; }
    .report-metrics-grid { gap: 3px !important; }
    .report-metrics-grid > * { min-height: 0 !important; padding: 4px 2px !important; border-radius: 5px !important; }
    .report-metrics-grid > * > div:first-child { font-size: 10px !important; margin-bottom: 2px !important; }
    .report-metrics-grid > * > div:nth-child(2) { font-size: 7px !important; min-height: 0 !important; line-height: 1.05 !important; }
    .report-metrics-grid > * > div:nth-child(3) { font-size: 11px !important; line-height: 1.05 !important; }
    .report-panels-grid { gap: 4px !important; margin-top: 4px !important; }
    .report-panels-grid > section { border-radius: 5px !important; box-shadow: none !important; }
    .report-panels-grid > section > div:first-child { min-height: 0 !important; padding: 4px 5px !important; font-size: 8px !important; gap: 4px !important; }
    .report-panels-grid > section > div:first-child span { width: 15px !important; height: 15px !important; flex-basis: 15px !important; font-size: 9px !important; }
    .report-panels-grid > section > div:nth-child(2) { padding: 4px !important; font-size: 7px !important; line-height: 1.12 !important; }
    .report-panels-grid > section > div:nth-child(2) * { line-height: 1.12 !important; }
    .report-panels-grid img { height: 35px !important; }
    .container-summary-grid { gap: 3px !important; }
    .container-summary-grid > div:first-child { min-height: 35px !important; }
    .container-summary-grid > div:first-child img { height: 35px !important; }
    .operational-report p, .operational-report li, .operational-report footer { font-size: 7px !important; line-height: 1.12 !important; margin-top: 2px !important; margin-bottom: 2px !important; }
    .operational-report footer { margin-top: 4px !important; padding-top: 3px !important; }
  `;
  node.appendChild(compactStyle);

  // Usar el ancho útil real del dispositivo, reservando un margen lateral
  // pequeño para que el informe nunca exceda la pantalla.
  const viewportWidth = Math.max(
    320,
    Math.floor(
      window.visualViewport?.width ||
      document.documentElement.clientWidth ||
      window.innerWidth ||
      390
    )
  );
  const captureWidth = Math.max(288, viewportWidth - 16);
  const isPhone = viewportWidth <= 640;
  const isTablet = viewportWidth > 640 && viewportWidth <= 1024;
  const devicePixelRatio = Math.max(1, window.devicePixelRatio || 1);
  const pixelRatio = Math.min(devicePixelRatio, 3);

  try {
    Object.assign(node.style, {
      position: "fixed",
      left: "0px",
      top: "0px",
      right: "auto",
      bottom: "auto",
      width: `${captureWidth}px`,
      minWidth: "0",
      maxWidth: `${captureWidth}px`,
      height: "auto",
      minHeight: "1px",
      margin: "0",
      padding: "0",
      transform: "none",
      overflow: "visible",
      overflowX: "hidden",
      boxSizing: "border-box",
      background: "#ffffff",
      zIndex: "-1"
    });

    if (reportContent) {
      Object.assign(reportContent.style, {
        display: "block",
        width: "100%",
        minWidth: "0",
        maxWidth: "100%",
        margin: "0",
        transform: "none",
        boxSizing: "border-box"
      });
    }

    // Aplicar la distribución según el dispositivo también a la captura.
    // Esto evita depender de cómo html-to-image interprete media queries.
    for (const { element } of responsiveNodes) {
      if (element.matches(".report-metrics-grid")) {
        element.style.setProperty(
          "grid-template-columns",
          isPhone ? "repeat(3,minmax(0,1fr))" :
            isTablet ? "repeat(3,minmax(0,1fr))" :
              "repeat(5,minmax(0,1fr))",
          "important"
        );
      } else if (element.matches(".report-panels-grid")) {
        element.style.setProperty(
          "grid-template-columns",
          "repeat(2,minmax(0,1fr))",
          "important"
        );
      } else if (element.matches(".container-summary-grid")) {
        element.style.setProperty(
          "grid-template-columns",
          viewportWidth <= 360 ? "minmax(0,1fr)" : "minmax(0,.9fr) minmax(0,1.1fr)",
          "important"
        );
      } else if (element.matches(".operational-report header")) {
        element.style.setProperty(
          "grid-template-columns",
          isPhone ? "repeat(2,minmax(0,1fr))" :
            "minmax(0,1.15fr) minmax(0,1fr) minmax(110px,.7fr)",
          "important"
        );
      }
      element.style.setProperty("min-width", "0", "important");
      element.style.setProperty("max-width", "100%", "important");
    }

    await new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    );

    // La anchura de salida debe ser la anchura disponible del dispositivo.
    // No usar scrollWidth: un único elemento interno desbordado puede inflar
    // toda la imagen y volverla más ancha que la pantalla.
    const width = Math.ceil(captureWidth);
    const height = Math.ceil(Math.max(
      node.scrollHeight,
      reportContent?.scrollHeight || 0,
      node.getBoundingClientRect().height
    ));

    if (!width || !height) {
      throw new Error("El informe no tiene dimensiones válidas.");
    }

    const capturedDataUrl = await toJpeg(node, {
      quality: 0.96,
      backgroundColor: "#ffffff",
      width,
      height,
      pixelRatio,
      cacheBust: true,
      style: {
        position: "relative",
        left: "0",
        top: "0",
        width: `${width}px`,
        maxWidth: `${width}px`,
        margin: "0",
        padding: "0",
        transform: "none",
        backgroundColor: "#ffffff"
      }
    });

    // Comprimir proporcionalmente el informe completo dentro de una sola
    // pantalla, sin recortar datos ni deformar la proporción.
    const fitted = await fitReportImageToScreen(capturedDataUrl);

    return {
      dataUrl: fitted.dataUrl,
      width: fitted.width,
      height: fitted.height,
      orientation: viewportWidth <= 650 ? "mobile" : "desktop"
    };
  } finally {
    compactStyle.remove();
    if (originalStyle === null) node.removeAttribute("style");
    else node.setAttribute("style", originalStyle);

    if (reportContent) {
      if (originalReportStyle === null) reportContent.removeAttribute("style");
      else reportContent.setAttribute("style", originalReportStyle);
    }

    for (const { element, style } of responsiveNodes) {
      if (style === null) element.removeAttribute("style");
      else element.setAttribute("style", style);
    }
  }
}


async function fitReportImageToScreen(dataUrl) {
  const image = new Image();
  image.src = dataUrl;
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = () => reject(new Error("No se pudo ajustar la imagen."));
  });

  const viewportWidth = Math.max(
    320,
    Math.floor(window.visualViewport?.width || document.documentElement.clientWidth || window.innerWidth || 390)
  );
  const viewportHeight = Math.max(
    320,
    Math.floor(window.visualViewport?.height || document.documentElement.clientHeight || window.innerHeight || 800)
  );

  // Márgenes pequeños para evitar que el visor o los controles del dispositivo
  // oculten los bordes. La imagen conserva su proporción original.
  const outputWidth = Math.max(288, Math.floor(viewportWidth - 16));
  const outputHeight = Math.max(288, Math.floor(viewportHeight - 24));
  const scaleFactor = 2;
  const canvas = document.createElement("canvas");
  canvas.width = outputWidth * scaleFactor;
  canvas.height = outputHeight * scaleFactor;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("No se pudo preparar el JPG.");

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);

  const scale = Math.min(
    canvas.width / image.naturalWidth,
    canvas.height / image.naturalHeight
  );
  const drawWidth = Math.max(1, Math.round(image.naturalWidth * scale));
  const drawHeight = Math.max(1, Math.round(image.naturalHeight * scale));
  const x = Math.round((canvas.width - drawWidth) / 2);
  const y = Math.round((canvas.height - drawHeight) / 2);

  context.drawImage(image, x, y, drawWidth, drawHeight);

  return {
    dataUrl: canvas.toDataURL("image/jpeg", 0.94),
    width: canvas.width,
    height: canvas.height
  };
}

async function generateQR(r) {
  try {
    if (!r?.id) {
      throw new Error("No se pudo identificar el informe guardado.");
    }

    setQrReport(r);
    setQrImage("");
    setPublicReportUrl("");

    // El QR contiene únicamente el enlace a la copia pública de visualización
    // de ESTE informe. La página pública consulta un único registro mediante RPC.
    const reportUrl = new URL("/", window.location.origin);
    reportUrl.searchParams.set("report", String(r.id));

    const image = await QRCode.toDataURL(reportUrl.href, {
      width: 480,
      margin: 4,
      errorCorrectionLevel: "H",
      type: "image/png"
    });

    setPublicReportUrl(reportUrl.href);
    setQrImage(image);
  } catch (error) {
    console.error("Error al generar el QR:", error);
    setQrReport(null);
    setQrImage("");
    setPublicReportUrl("");
    setNotice(`${t.qrError} ${error?.message || "Error desconocido"}`);
  }
}


async function shareQRJpg(r) {
  if (!r) return;

  setSharingQR(true);

  try {
    // Utilizar la captura maestra del informe
    const { dataUrl } = await captureReportJpg(r, { orientation: "mobile" });

    const response = await fetch(dataUrl);
    const blob = await response.blob();

    if (!blob.size) {
      throw new Error("La imagen generada está vacía.");
    }

    const filename =
      `adecoagro-${r.report_date}-turno-${r.work_shift || "sin-turno"}.jpg`;

    const file = new File([blob], filename, {
      type: "image/jpeg"
    });

    if (
      navigator.share &&
      navigator.canShare &&
      navigator.canShare({ files: [file] })
    ) {
      await navigator.share({
        files: [file],
        title: "Informe operacional ADECOAGRO"
      });
    } else {
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = objectUrl;
      link.download = filename;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 3000);
    }

    setNotice("Imagen completa del informe preparada correctamente.");
  } catch (error) {
    if (error?.name !== "AbortError") {
      setNotice(
        "No se pudo preparar la imagen: " +
        (error?.message || "Error desconocido")
      );
    }
  } finally {
    setSharingQR(false);
  }
}

  function shareWhatsApp(r, sharedUrl = "") {
    const url = sharedUrl ||
      `${window.location.origin}/?report=${encodeURIComponent(r.id)}`;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(
        "ADECOAGRO MINING CLOUD - Informe operacional: " + url
      )}`,
      "_blank"
    );
  }


async function exportPdf(r) {
  try {
    if (!r?.id) {
      throw new Error("No se pudo identificar el informe.");
    }

    // Obtener exactamente la misma imagen utilizada por JPG y QR
    const { dataUrl, width, height } = await captureReportJpg(r, { fitDevice: false });

    if (!width || !height) {
      throw new Error("El informe no tiene dimensiones válidas.");
    }

    // Crear PDF vertical A4
    const doc = new jsPDF("p", "mm", "a4");

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    const margin = 8;
    const printableWidth = pageWidth - margin * 2;
    const printableHeight = pageHeight - margin * 2;

    // Mantener la proporción original del informe
    const imageHeight = printableWidth * (height / width);

    // Calcular cuántas páginas A4 se necesitan
    const totalPages = Math.max(
      1,
      Math.ceil(imageHeight / printableHeight)
    );

    // Insertar la misma imagen en cada página,
    // desplazándola verticalmente para continuar el contenido.
    for (let page = 0; page < totalPages; page++) {
      if (page > 0) {
        doc.addPage();
      }

      const offset = page * printableHeight;

      doc.addImage(
        dataUrl,
        "JPEG",
        margin,
        margin - offset,
        printableWidth,
        imageHeight,
        undefined,
        "FAST"
      );
    }

    doc.save(
      `adecoagro-${r.report_date}-turno-${r.work_shift || "sin-turno"}.pdf`
    );

    setNotice("Informe PDF generado correctamente.");
  } catch (error) {
    console.error("Error al generar PDF:", error);

    setNotice(
      `${t.pdfError} ${error?.message || "Error desconocido"}`
    );
  }
}

async function exportJpg(r) {
  try {
    if (!r?.id) {
      setNotice("No se pudo identificar el informe para generar el JPG.");
      return;
    }
    // Una sola opción JPG: detectar automáticamente teléfono o computadora.
    const viewportWidth = Math.floor(
      window.visualViewport?.width || document.documentElement.clientWidth || window.innerWidth || 390
    );
    const isPhone = viewportWidth <= 650;
    const orientation = isPhone ? "mobile" : "desktop";
    const { dataUrl } = await captureReportJpg(r, { orientation });
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    if (!blob.size) throw new Error("La imagen generada está vacía.");

    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = `adecoagro-${r.report_date}-turno-${r.work_shift || "sin-turno"}.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 3000);
    setNotice(isPhone
      ? "JPG generado automáticamente para teléfono, ajustado al ancho del dispositivo."
      : "JPG generado automáticamente para computadora, ajustado al ancho de pantalla.");
  } catch (error) {
    console.error("Error al generar JPG:", error);
    setNotice("No se pudo generar el JPG: " + (error?.message || "Error desconocido"));
  }
}

  function operatorStatusLabel(status) {
    const labels = {
      "pt-BR": {
        operacion: "Em operação",
        folga: "Folga / descanso",
        ferias: "Férias",
        banco_horas: "Banco de horas",
        atestado: "Atestado médico",
        falta: "Falta"
      },
      "es-419": {
        operacion: "En operación",
        folga: "Descanso",
        ferias: "Vacaciones",
        banco_horas: "Banco de horas",
        atestado: "Certificado médico",
        falta: "Ausencia"
      },
      "en-US": {
        operacion: "Operating",
        folga: "Day off / Rest",
        ferias: "Vacation",
        banco_horas: "Time off in lieu",
        atestado: "Medical leave",
        falta: "Absence"
      }
    };
    const languageLabels = labels[lang] || labels["pt-BR"];
    return languageLabels[status] || status || languageLabels.operacion;
  }

  function label(k) {
    return ({
      report_date: t.date,
      work_shift: t.shift,
      operator_names: t.operator,
      rest_type: t.rest,
      rest_person:
        lang === "pt-BR"
          ? "Nome da pessoa"
          : lang === "es-419"
            ? "Nombre de la persona"
            : "Person's name",
      hashrate: t.hash,
      miners_online: t.online,
      miners_offline: t.offline,
      container_miners_online: "Mineradoras Container",
      container_availability: "Disponibilidade Container (%)",
      availability: t.availability,
      power_mw: t.power,
     
monthly_kwh: t.month,
consumption_shift_a_kwh: "Consumo - Turno A (kWh)",
consumption_shift_b_kwh: "Consumo - Turno B (kWh)",
consumption_shift_c_kwh: "Consumo - Turno C (kWh)",

      generators_online: t.generators,
      incidents: t.events,
      maintenance: t.maintenance,
      next_shift_pending: t.pending,
      supervisor_guidance: t.guidance
    })[k];
  }

  async function signOut() {
    await supabase.auth.signOut();
    setRecoveryMode(false);
    setActiveSection("home");
  }

  if (!configured) {
    return (
      <main className="center">
        <section className="panel">
          <h1>ADECOAGRO MINING CLOUD</h1>
          <p>
            O código está pronto para configurar, mas ainda faltam as
            credenciais do projeto Supabase.
          </p>
          <p>
            Crie um arquivo <code>.env</code> com base em{" "}
            <code>.env.example</code>, preenchendo a URL e a chave
            publicável do Supabase. Nunca coloque a chave service_role
            no navegador.
          </p>
        </section>
      </main>
    );
  }

  // Pantalla de recuperación o establecimiento de contraseña
  if (recoveryMode) {
    return (
      <main className="app-layout unauthenticated">
        <header>
          <div className="brand-area">
            <img src={LOGO} alt="ADECO ENERGIA" className="adeco-logo" />
            <div>
              <div className="brand">
                ADECOAGRO <span>MINING CLOUD</span>
              </div>
              <small>Energia em crescimento</small>
            </div>
          </div>
        </header>

        <section className="panel login">
          <h2>{t.createNewPassword}</h2>
          <p>
            {t.newPasswordIntro}
          </p>

          <form onSubmit={updateOwnPassword}>
            <label>
              {t.newPassword}
              <input
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                minLength={8}
                required
              />
            </label>

            <label>
              {t.confirmPassword}
              <input
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                minLength={8}
                required
              />
            </label>

            <button type="submit" disabled={passwordLoading}>
              {passwordLoading ? t.updating : t.savePassword}
            </button>
          </form>

          {notice && <p>{notice}</p>}
        </section>
      </main>
    );
  }

  return (
   <main className={`app-layout ${sharedId ? "shared-report-layout" : session ? "authenticated" : "unauthenticated login-page"}`}>
      <header>
        <div className="brand-area">
          <img
            src={LOGO}
            alt="ADECO ENERGIA"
            className="adeco-logo"
          />

          <div>
            <div className="brand">
              ADECOAGRO <span>MINING CLOUD</span>
            </div>
            <small>Energia em crescimento</small>
          </div>
        </div>

        <div className="tools">
          <select
            value={lang}
            onChange={e => {
              setLang(e.target.value);
              localStorage.setItem("amc-lang", e.target.value);
            }}
          >
            <option value="pt-BR">Português</option>
            <option value="es-419">Español</option>
            <option value="en-US">English</option>
          </select>
        </div>
      </header>

{sharedId ? (
  <section className="panel public-report-view" style={{ width: "100%", maxWidth: "100%", minWidth: 0, boxSizing: "border-box", margin: "8px auto", padding: "clamp(4px, 1.2vw, 12px)", overflow: "hidden" }}>
    <style>{`
      .public-report-view, .public-report-view * { box-sizing: border-box; }
      .public-report-view .operational-report { width: 100% !important; max-width: 100% !important; min-width: 0 !important; }
      .public-report-view .report-metrics-grid { grid-template-columns: repeat(5, minmax(0, 1fr)) !important; }
      .public-report-view .report-panels-grid { grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)) !important; }
      .public-report-view img { max-width: 100%; height: auto; }
      @media (max-width: 650px) {
        .public-report-view { padding: 4px !important; }
        .public-report-view .report-metrics-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
        .public-report-view .report-panels-grid { grid-template-columns: minmax(0, 1fr) !important; }
        .public-report-view .operational-report { padding: 8px !important; border-width: 2px !important; }
      }
    `}</style>
    {publicReportLoading ? (
      <p>Carregando relatório...</p>
    ) : publicReport ? (
      <>
        <h2>ADECOAGRO MINING CLOUD · Relatório operacional</h2>
        {renderReport(publicReport)}
      </>
    ) : (
      <p>{notice || t.reportNotFound}</p>
    )}
  </section>
) : !session ? (
 
<div className="login-screen">
  <section className="login-panel">
    <div className="login-brand">
      <img
        src={LOGO}
        alt="ADECO ENERGIA"
        className="login-logo"
      />
      <h1>ADECOAGRO</h1>
      <span>MINING CLOUD</span>
      <p>Energia em crescimento</p>
    </div>

    <h2>Bem-vindo / Bienvenido</h2>
    <p className="login-intro">{t.googleRegistration}</p>

    {!isAppInstalled && (deferredInstallPrompt || isIOSDevice) && (
      <div className="login-install">
        <button type="button" onClick={installApp}>
          {t.installApp}
        </button>

        {showIOSInstallHelp && isIOSDevice && (
          <p>{t.iosInstallHelp}</p>
        )}
      </div>
    )}

    <button
      className="login-google"
      onClick={signInGoogle}
      disabled={authLoading}
    >
      {authLoading ? t.wait : t.login}
    </button>

<button
  type="button"
  className="login-email-toggle"
  onClick={() => {
    setShowEmailLogin(!showEmailLogin);
    setShowPassword(false);
  }}
  disabled={authLoading}
>
  ✉️ {showEmailLogin ? t.cancel : t.loginEmail}
</button>

{showEmailLogin && (
  <>
    <div className="auth-divider">
      <span>{t.or}</span>
    </div>

    <form onSubmit={signInEmail}>
      <label>
        Correo, nombre de usuario o código inicial
        <input
          type="text"
          autoComplete="username"
          value={authEmail}
          onChange={e => setAuthEmail(e.target.value)}
          placeholder="Correo, usuario o código inicial"
          required
        />
      </label>

      <label>
        {t.password}
        <div className="password-input">
          <input
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={authPassword}
            onChange={e => setAuthPassword(e.target.value)}
            placeholder={t.passwordPlaceholder}
            required
          />

          <button
            type="button"
            className="secondary"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? t.hide : t.show}
          </button>
        </div>
      </label>

      <button
        type="submit"
        className="login-submit"
        disabled={authLoading}
      >
        {authLoading ? t.entering : t.loginEmail}
      </button>
    </form>

    {authEmail.includes("@") && (
      <button
        type="button"
        className="login-recovery"
        onClick={recoverPassword}
        disabled={authLoading}
      >
        {t.forgotPassword}
      </button>
    )}
  </>
)}
    {notice && <p className="login-notice">{notice}</p>}

    <div className="login-footer">
      ADECOAGRO · MINING CLOUD
    </div>
  </section>

  <section className="login-showcase">
    <div className="showcase-content">
      <span className="showcase-label">
        AGRICULTURA · ENERGIA · TECNOLOGIA
      </span>

      <h1>Energia em crescimento</h1>

      <p>
        Unindo a força do agronegócio, a energia renovável
        e a inovação da mineração digital.
      </p>

      <div className="showcase-pillars">
        <span>🌱 Agricultura</span>
        <span>⚡ Energia renovável</span>
        <span>🖥️ Mineração Bitcoin</span>
      </div>
    </div>

    <div className="showcase-footer">
      ADECOAGRO MINING CLOUD
    </div>
  </section>
</div>

     ) : profile && profile.status !== "approved" && !isAdmin ? (
        <section className="panel">
          <h2>
            {profile.status === "blocked" ? t.blocked : t.pendingStatus}
          </h2>
          <p>
            {profile.status === "blocked"
              ? t.contactAdmin
              : t.waiting}
          </p>

          <button className="secondary" onClick={signOut}>
            {t.logout}
          </button>
        </section>
      ) : mustChangePassword ? (
        <section className="panel login">
          <h2>{t.mandatoryPasswordTitle}</h2>
          <p>
            {t.mandatoryPasswordText}
          </p>

          <form onSubmit={updateOwnPassword}>
            <label>
              {t.newPassword}
              <input
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                minLength={8}
                required
              />
            </label>

            <label>
              {t.confirmPassword}
              <input
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                minLength={8}
                required
              />
            </label>

            <button type="submit" disabled={passwordLoading}>
              {passwordLoading ? t.updating : t.changePasswordContinue}
            </button>
          </form>

          <button className="secondary" onClick={signOut}>
            Salir
          </button>
        </section>
      ) : profile && !profile.username ? (
        <section className="panel login">
          <h2>Crear nombre de usuario</h2>
          <p>Tu cuenta actual todavía no tiene nombre de usuario. Registra uno para poder ingresar en adelante con usuario y contraseña.</p>
          <form onSubmit={saveMyUsername}>
            <label>
              Nombre de usuario
              <input
                type="text"
                autoComplete="username"
                minLength={3}
                maxLength={30}
                value={usernameToSet}
                onChange={e => setUsernameToSet(e.target.value.toLowerCase())}
                placeholder="ejemplo.operador"
                required
              />
            </label>
            <small>Usa de 3 a 30 caracteres: letras, números, punto, guion o guion bajo.</small>
            <button type="submit" disabled={usernameSaving}>
              {usernameSaving ? "Guardando..." : "Guardar nombre de usuario"}
            </button>
          </form>
          <button className="secondary" onClick={signOut}>Salir</button>
        </section>
      ) : (
        <>
          <aside className="sidebar">
            <div className="sidebar-user">
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt="Foto de perfil"
                  className="user-avatar"
                />
              ) : (
                <div className="user-avatar">👤</div>
              )}

              <strong>{userName}</strong>
              <small>
                {profile?.has_personal_email === false
                  ? `Usuario: ${profile?.username || ""}`
                  : session?.user?.email}
              </small>
            </div>

            <nav className="sidebar-menu">
              <button
                className={activeSection === "home" ? "menu-active" : "menu-button"}
                onClick={() => setActiveSection("home")}
              >
                🏠 {t.home}
              </button>

              <button
                className={activeSection === "history" ? "menu-active" : "menu-button"}
                onClick={() => setActiveSection("history")}
              >
                📁 {t.history}
              </button>

              {isAdmin && (
                <>
                  <button className={activeSection === "users" ? "menu-active" : "menu-button"} onClick={() => setActiveSection("users")}>👥 {t.admin}</button>
                  <button className={activeSection === "operators" ? "menu-active" : "menu-button"} onClick={() => setActiveSection("operators")}>🧑‍🔧 Gestión de Operadores</button>
                </>
              )}

              <button
                className={activeSection === "profile" ? "menu-active" : "menu-button"}
                onClick={() => setActiveSection("profile")}
              >
                👤 {t.profile}
              </button>

              <button className="menu-button" onClick={signOut}>
                🚪 {t.logout}
              </button>
            </nav>
          </aside>

          {activeSection === "home" && (
            <section className="panel">
              <h2>{t.title}</h2>

              {notice && (
                <p
                  role="status"
                  aria-live="polite"
                  style={{
                    margin: "12px 0",
                    padding: "11px 13px",
                    borderRadius: 8,
                    border: "1px solid #c7d8ca",
                    background: "#f0f7f1",
                    color: "#174c35",
                    fontWeight: 600,
                    overflowWrap: "anywhere"
                  }}
                >
                  {notice}
                </p>
              )}

              <section className="dashboard-section" aria-label={t.dashboard}>
                <div className="dashboard-heading">
                  <h3>{t.dashboard}</h3>
                  <span>{latestReport ? `${t.latestReport}: ${latestReport.report_date} · ${t.shiftLabel} ${latestReport.work_shift || "-"}` : t.noDashboardData}</span>
                </div>
                {latestReport ? (
                  <div className="dashboard-grid">
                    <div
  className="metric-card"
  style={{ gridColumn: "1 / -1" }}
>
  <span>{t.operators}</span>
  <strong>
    {Array.isArray(latestReport.operator_assignments) && latestReport.operator_assignments.length ? latestReport.operator_assignments.map(item => item.name + " — " + operatorStatusLabel(item.status)).join(" · ") : (Array.isArray(latestReport.operators) ? latestReport.operators.join(", ") : String(latestReport.operators || "").trim() || "—")}
  </strong>
</div>
                    <div className="metric-card">
                      <span>{t.minersOnline}</span>
                      <strong>{latestReport.miners_online ?? 0}</strong>
                    </div>
                    <div className="metric-card">
                      <span>{t.minersOffline}</span>
                      <strong>{latestReport.miners_offline ?? 0}</strong>
                    </div>
                    <div className="metric-card">
                      <span>{t.availability}</span>
                      <strong>{Number(latestReport.availability_pct || 0).toFixed(2)}%</strong>
                    </div>
                    <div className="metric-card">
                      <span>{t.electricity}</span>
                      <strong>{latestReport.power_mw ?? 0} MW</strong>
                    </div>
                    <div className="metric-card">
                      <span>{t.month}</span>
                      <strong>{latestReport.month_consumption_kwh ?? 0} kWh</strong>
                    </div>
                    <div className="metric-card">
                      <span>{t.activeGenerators}</span>
                      <strong>{latestReport.generators_running ?? 0}/3</strong>
                    </div>
                  </div>
                ) : (
                  <p className="dashboard-empty">{t.noDashboardData}</p>
                )}
              </section>

              <form onSubmit={save} lang={lang} spellCheck={true} noValidate>
                <section className="panel" style={{ margin: "12px 0", padding: 14 }}>
                  <h3>Operadores del turno</h3>
                  <p>Selecciona las personas de este informe y asigna a cada una su situación. Cada nuevo informe comienza sin nombres seleccionados.</p>
                  {form.operator_assignments.map((assignment, index) => (
                    <div key={index} style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr) auto", gap: 8, alignItems: "end", marginBottom: 10 }}>
                      <label>Operador
                        <select value={assignment.operator_id || assignment.name} onChange={e => {
                          const chosen = operatorDirectory.find(item => item.id === e.target.value);
                          const next = [...form.operator_assignments];
                          next[index] = chosen ? { operator_id: chosen.id, name: chosen.name, status: assignment.status || "operacion" } : { ...assignment, operator_id: "", name: e.target.value };
                          setForm({ ...form, operator_assignments: next });
                        }} required>
                          <option value="">Seleccionar operador</option>
                          {operatorDirectory.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                          {assignment.name && !operatorDirectory.some(item => item.name === assignment.name) && <option value={assignment.name}>{assignment.name} (histórico)</option>}
                        </select>
                      </label>
                      <label>Situación
                        <select value={assignment.status} onChange={e => { const next = [...form.operator_assignments]; next[index] = { ...assignment, status: e.target.value }; setForm({ ...form, operator_assignments: next }); }}>
                          <option value="operacion">En operación</option><option value="folga">Folga / descanso</option><option value="ferias">Férias / vacaciones</option><option value="banco_horas">Banco de horas</option><option value="atestado">Atestado médico</option><option value="falta">Falta / ausencia</option>
                        </select>
                      </label>
                      <button type="button" className="danger" onClick={() => setForm({ ...form, operator_assignments: form.operator_assignments.filter((_, i) => i !== index) })}>Quitar</button>
                    </div>
                  ))}
                  <button type="button" className="secondary" onClick={() => setForm({ ...form, operator_assignments: [...form.operator_assignments, { operator_id: "", name: "", status: "operacion" }] })} disabled={!operatorDirectory.length}>+ Agregar operador al informe</button>
                  {!operatorDirectory.length && <p>No hay operadores activos disponibles. Solicita al administrador que agregue nombres.</p>}
                </section>
                <div className="fields">
                  {fields.map(k => (
                    <label
                      key={k}
                      className={[
                        "field-order-" + fields.indexOf(k),
                        ["incidents", "maintenance", "next_shift_pending", "supervisor_guidance"].includes(k) ? "wide" : ""
                      ].filter(Boolean).join(" ")}
                    >
                      {label(k)}

                      {k === "work_shift" ? (
                        <select
                          value={form.work_shift}
                          onChange={e => setForm({
                            ...form,
                            work_shift: e.target.value
                          })}
                          required
                        >
                          <option value="">{t.selectShift}</option>
                          <option value="A">{t.shiftA}</option>
                          <option value="B">{t.shiftB}</option>
                          <option value="C">{t.shiftC}</option>
                        </select>
                      ) : k === "rest_type" ? (
                        <select
                          value={form.rest_type}
                          onChange={e => {
                            const selectedType = e.target.value;
                            setForm({
                              ...form,
                              rest_type: selectedType,
                              rest_person: selectedType === "none"
                                ? ""
                                : form.rest_person
                            });
                          }}
                        >
                          <option value="none">
                            {lang === "pt-BR"
                              ? "Sem descanso"
                              : lang === "es-419"
                                ? "Sin descanso"
                                : "No absence"}
                          </option>
                          <option value="folga">
                            {lang === "pt-BR" ? "Folga" : lang === "es-419" ? "Descanso" : "Day off"}
                          </option>
                          <option value="atestado">
                            {lang === "pt-BR" ? "Atestado" : lang === "es-419" ? "Certificado médico" : "Medical leave"}
                          </option>
                          <option value="banco de horas">{t.timeBank}</option>
                          <option value="ferias">{t.vacation}</option>
                          <option value="falta">
                            {lang === "pt-BR" ? "Falta" : lang === "es-419" ? "Ausencia" : "Absence"}
                          </option>
                        </select>
                      ) : k === "rest_person" ? (
                        <VoiceField
                          value={form.rest_person}
                          disabled={form.rest_type === "none"}
                          lang={lang}
                          onChange={value => setForm({ ...form, rest_person: value })}
                          placeholder={form.rest_type === "none" ? t.noRest : t.restPerson}
                          required={form.rest_type !== "none"}
                        />
                      ) : [
                        "incidents",
                        "maintenance",
                        "next_shift_pending",
                        "supervisor_guidance"
                      ].includes(k) ? (
                        <VoiceField
                          rows={3}
                          lang={lang}
                          value={form[k]}
                          onChange={value => setForm({ ...form, [k]: value })}
                        />
) : k === "miners_online" ? (
  <input
    type="number"
    min="0"
    max={TOTAL_MINERS}
    step="1"
    value={form.miners_online}
    onChange={e => setForm({
      ...form,
      miners_online: e.target.value
    })}
    placeholder="0"
    required
  />
) : k === "availability" ? (
  <input
    type="number"
    value={availability}
    readOnly
    placeholder="0.00"
  />
) : k === "miners_offline" ? (
  <input
    type="number"
    value={offlineValue}
    readOnly
    placeholder="0"
  />
) : k === "container_miners_online" ? (
  <input
    type="number"
    min="0"
    max={TOTAL_CONTAINER_MINERS}
    step="1"
    value={form.container_miners_online}
    onChange={e => setForm({
      ...form,
      container_miners_online: e.target.value
    })}
    placeholder="0"
    required
  />
) : k === "container_availability" ? (
  <input
    type="number"
    value={containerAvailability}
    readOnly
    placeholder="0.00"
  />
 ) : k === "monthly_kwh" ? (
  <input
    type="number"
    value={monthlyConsumptionPreview}
    readOnly
    aria-readonly="true"
    title="Calculado automaticamente pelas leituras dos turnos A, B e C"
  />
) : k === "generators_online" ? (
  <select
    value={form.generators_online}
    onChange={e => setForm({
      ...form,
      generators_online: e.target.value
    })}
    required
  >
    <option value="">{t.select}</option>
    <option value="0">0/3</option>
    <option value="1">1/3</option>
    <option value="2">2/3</option>
    <option value="3">3/3</option>
  </select>
) : (
                        <input
                          required={
                            k === "report_date" ||
                            k === "operator_names"
                          }
                          type={
                            k === "report_date"
                              ? "date"
                              : k === "operator_names"
                                ? "text"
                                : "number"
                          }
                          min={
                            ["miners_online", "miners_offline"].includes(k)
                              ? 0
                              : undefined
                          }
                          max={
                            ["miners_online", "miners_offline"].includes(k)
                              ? TOTAL_MINERS
                              : undefined
                          }
                          step={
                            ["miners_online", "miners_offline"].includes(k)
                              ? 1
                              : "any"
                          }
                          value={form[k]}
                          onChange={e => setForm({
                            ...form,
                            [k]: e.target.value
                          })}
                        />
                      )}
                    </label>
                  ))}
                </div>

                <label style={{ display: "flex", alignItems: "center", gap: 10, margin: "12px 0", padding: 12, border: "1px solid #c99b45", borderRadius: 10, background: "#fff8e8" }}>
                  <input
                    type="checkbox"
                    checked={Boolean(form.meter_reset_detected)}
                    onChange={e => setForm({
                      ...form,
                      meter_reset_detected: e.target.checked
                    })}
                    style={{ width: 18, height: 18 }}
                  />
                  <span><strong>O contador foi reiniciado ou substituído</strong><br />
                    <small>Marque para iniciar um novo ciclo usando a leitura informada como referência, mesmo que ela seja maior que a anterior.</small>
                  </span>
                </label>

                {(form.meter_reset_detected || (
                  num(form[({ A: "consumption_shift_a_kwh", B: "consumption_shift_b_kwh", C: "consumption_shift_c_kwh" })[form.work_shift]]) !== null &&
                  getPreviousValidMeterReading(reports, form.report_date, form.work_shift) !== null &&
                  num(form[({ A: "consumption_shift_a_kwh", B: "consumption_shift_b_kwh", C: "consumption_shift_c_kwh" })[form.work_shift]]) < getPreviousValidMeterReading(reports, form.report_date, form.work_shift)
                )) && (
                  <section className="panel" style={{ margin: "12px 0", padding: 14, borderColor: "#c99b45", background: "#fff8e8" }}>
                    <h3>↻ Reinicialização do contador</h3>
                    <p>Ao salvar, informe a nova leitura de referência. Essa leitura será a base do novo ciclo; o consumo começa em 0 kWh e não reaproveita a leitura acumulada anterior. Informe ajuste manual somente se houver consumo anterior ainda não registrado.</p>
                  </section>
                )}

                <button type="submit" disabled={savingReport}>{savingReport ? "Salvando relatório..." : t.save}</button>

                {editing && (
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => {
                      setEditing(null);
                      setForm(createBlankForm());
                    }}
                  >
                    Cancelar edición
                  </button>
                )}
              </form>
            </section>
          )}

          {activeSection === "history" && (
            <section className="panel">
              <h2>{t.history}</h2>

              <div className="history-filters">
                <label>
                  {t.filterDate}
                  <input type="date" value={historyDate} onChange={e => setHistoryDate(e.target.value)} />
                </label>
                <label>
                  {t.filterShift}
                  <select value={historyShift} onChange={e => setHistoryShift(e.target.value)}>
                    <option value="">{t.allShifts}</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                </label>
                <label>
                  {t.filterOperator}
                  <input type="search" value={historyOperator} onChange={e => setHistoryOperator(e.target.value)} placeholder={t.filterOperator} />
                </label>
                <button type="button" className="secondary filter-clear" onClick={() => { setHistoryDate(""); setHistoryShift(""); setHistoryOperator(""); }}>
                  {t.clearFilters}
                </button>
              </div>
              <p className="history-count">{filteredReports.length} {t.results}</p>

              {filteredReports.length === 0 ? (
                <p>{t.noReports}</p>
              ) : (
                filteredReports.map(r => {
                  const canManage =
                    isAdmin || r.created_by === session.user.id;

                  return (
                    <article className="report" key={r.id}>
                      <div className="reporthead">
                       <h3>
  {r.report_date} · {r.work_shift ? `Turno ${r.work_shift}` : ""}
</h3>
                        <div className="report-actions">
                          <button
                            className="secondary"
                            onClick={() => exportPdf(r)}
                          >
                            PDF
                          </button>

                          <button className="secondary" onClick={() => exportJpg(r)}>Generar JPG</button>

                          <button
                            className="secondary"
                            onClick={() => generateQR(r)}
                          >
                            QR
                          </button>

                          <button
                            className="secondary"
                            onClick={() => shareWhatsApp(r)}
                          >
                            WhatsApp
                          </button>

                          {canManage && (
                            <>
                              <button
                                className="secondary"
                                onClick={() => edit(r)}
                              >
                                Editar
                              </button>

                              <button
                                className="danger"
                                onClick={() => deleteReport(r)}
                              >
                                Eliminar
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {renderReport(r)}
                    </article>
                  );
                })
              )}
            </section>
          )}

          {activeSection === "operators" && isAdmin && (
            <section className="panel">
              <h2>Gestión de Operadores</h2>
              <p>Lista independiente de las cuentas de acceso. Desactivar un nombre no lo elimina de los informes anteriores.</p>
              <form onSubmit={addDirectoryOperator} style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "end" }}>
                <label style={{ flex: "1 1 240px" }}>Nombre completo<input value={newDirectoryOperator} onChange={e => setNewDirectoryOperator(e.target.value)} maxLength={120} placeholder="Nombre del nuevo operador" required /></label>
                <button type="submit">Agregar operador</button>
              </form>
              <h3>Operadores activos ({operatorDirectory.length})</h3>
              {operatorDirectory.map(item => <div key={item.id} className="userrow"><div className="userrow-main">{editingDirectoryOperator?.id === item.id ? <form onSubmit={e => { e.preventDefault(); renameDirectoryOperator(item.id, editingDirectoryOperator.name); }}><input value={editingDirectoryOperator.name} onChange={e => setEditingDirectoryOperator({ ...editingDirectoryOperator, name: e.target.value })} required /><button type="submit">Guardar nombre</button><button type="button" className="secondary" onClick={() => setEditingDirectoryOperator(null)}>Cancelar</button></form> : <b>{item.name}</b>}</div><div className="userrow-actions"><button type="button" className="secondary" onClick={() => setEditingDirectoryOperator({ id: item.id, name: item.name })}>Editar</button><button type="button" className="danger" onClick={() => deactivateDirectoryOperator(item.id)}>Desactivar</button></div></div>)}
            </section>
          )}

          {activeSection === "users" && isAdmin && (
            <section className="panel">
              <h2>{t.admin}</h2>

              <p>
                Administrador principal: {ADMIN}. Limite planejado:
                1 administrador + 9 operadores.
              </p>

              <section className="panel" style={{ marginBottom: "18px" }}>
                <h3>Crear nuevo operador</h3>
                <p>Máximo permitido: 9 operadores. La cuenta deberá cambiar la contraseña temporal en su primer acceso.</p>
                <form onSubmit={createOperator}>
                  <label>
                    Nombre completo
                    <input
                      type="text"
                      value={newOperatorName}
                      onChange={e => setNewOperatorName(e.target.value)}
                      maxLength={120}
                      required
                    />
                  </label>
                  <label>
                    ¿El operador tiene correo personal?
                    <select
                      value={newOperatorHasEmail ? "yes" : "no"}
                      onChange={e => setNewOperatorHasEmail(e.target.value === "yes")}
                    >
                      <option value="yes">Sí, tiene correo personal</option>
                      <option value="no">No, no tiene correo personal</option>
                    </select>
                  </label>
                  {newOperatorHasEmail && (
                    <label>
                      Correo personal
                      <input
                        type="email"
                        value={newOperatorEmail}
                        onChange={e => setNewOperatorEmail(e.target.value)}
                        placeholder="operador@correo.com"
                        required
                      />
                    </label>
                  )}
                  <label>
                    Contraseña temporal (mínimo 12 caracteres)
                    <input
                      type="password"
                      value={newOperatorPassword}
                      onChange={e => setNewOperatorPassword(e.target.value)}
                      minLength={12}
                      maxLength={72}
                      autoComplete="new-password"
                      required
                    />
                  </label>
                  <button type="submit" disabled={createOperatorLoading}>
                    {createOperatorLoading ? "Creando operador..." : "Crear cuenta de operador"}
                  </button>
                </form>
                {createdOperatorAccess && (
                  <div className="panel" style={{ marginTop: "14px", border: "2px solid #26704b" }}>
                    <h4>Credenciales iniciales de {createdOperatorAccess.fullName}</h4>
                    <p><b>Código inicial:</b> <code style={{ fontSize: "1.15rem" }}>{createdOperatorAccess.loginCode}</code></p>
                    <p><b>Contraseña temporal:</b> <code>{createdOperatorAccess.temporaryPassword}</code></p>
                    <p>Entrega estos dos datos al operador. En su primer acceso deberá cambiar la contraseña y elegir su propio nombre de usuario.</p>
                    <button type="button" className="secondary" onClick={() => setCreatedOperatorAccess(null)}>Cerrar credenciales</button>
                  </div>
                )}
              </section>

              {users.map(u => (
                <div className="userrow" key={u.id}>
                  <div className="userrow-main">
                    <b>{u.full_name || u.username || "Operador"}</b>
                    <small>
                      Usuario: {u.username || "Pendiente"} · {u.has_personal_email === false ? "Sin correo personal" : u.email} · {u.status} · {u.role}
                      {u.login_code ? ` · Código inicial: ${u.login_code}` : ""}
                      {u.must_change_password ? ` · ${t.passwordPending}` : ""}
                    </small>
                  </div>

                  <div className="userrow-actions">
                    {u.role !== "admin" && (
                      <>
                        <button onClick={() => statusChange(u.id, "approved")}>
                          {t.approve}
                        </button>

                        <button
                          className="danger"
                          onClick={() => statusChange(u.id, "blocked")}
                        >
                          {t.block}
                        </button>

                        <button
                          type="button"
                          className="secondary"
                          onClick={() => {
                            setTemporaryPasswordUser(
                              temporaryPasswordUser === u.id ? "" : u.id
                            );
                            setTemporaryPassword("");
                          }}
                        >
                          {t.assignTempPassword}
                        </button>

                        {temporaryPasswordUser === u.id && (
                          <div className="temporary-password-form">
                            <label>
                              {t.tempPasswordMinLabel}
                              <input
                                type="password"
                                autoComplete="new-password"
                                minLength={12}
                                maxLength={72}
                                value={temporaryPassword}
                                onChange={e => setTemporaryPassword(e.target.value)}
                                placeholder={t.tempPasswordPlaceholder}
                              />
                            </label>

                            <button
                              type="button"
                              onClick={() => assignTemporaryPassword(u.id)}
                              disabled={
                                temporaryPasswordLoading ||
                                temporaryPassword.length < 12
                              }
                            >
                              {temporaryPasswordLoading
                                ? "Asignando..."
                                : t.confirmTempPassword}
                            </button>

                            <button
                              type="button"
                              className="secondary"
                              onClick={() => {
                                setTemporaryPasswordUser("");
                                setTemporaryPassword("");
                              }}
                              disabled={temporaryPasswordLoading}
                            >
                              {t.cancel}
                            </button>

                            <small>
                              {t.operatorMustChange}

                            </small>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))}
            </section>
          )}

          {activeSection === "profile" && (
            <section className="panel">
              <h2>{t.profile}</h2>

              <div className="profile-card">
                {profilePhoto ? (
                  <img
                    src={profilePhoto}
                    alt={t.profilePhotoAlt}
                    className="profile-photo"
                  />
                ) : (
                  <div className="profile-photo-placeholder">👤</div>
                )}

                <label>
                  {t.changePhoto}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={uploadProfilePhoto}
                    disabled={photoLoading}
                  />
                </label>

                {photoLoading && <p>{t.uploadingPhoto}</p>}

                <label>
                  {t.profileName}
                  <input
                    type="text"
                    value={profileName}
                    onChange={e => setProfileName(e.target.value)}
                    placeholder={t.namePlaceholder}
                  />
                </label>

                <label>
                  {profile?.has_personal_email === false ? "Correo personal" : t.currentEmail}
                  <input
                    type="text"
                    value={profile?.has_personal_email === false ? "Esta cuenta no tiene correo personal" : (session?.user?.email || "")}
                    readOnly
                  />
                </label>

                <button
                  onClick={saveProfile}
                  disabled={savingProfile}
                >
                  {savingProfile ? t.saving : t.saveChanges}
                </button>

                {profile?.has_personal_email !== false && (
                <>
                <hr />

                <h3>{t.changeEmailHeading}</h3>
                <p>
                  {t.changeEmailDescription}
                </p>

                <form onSubmit={changeOwnEmail}>
                  <label>
                    {t.newEmail}
                    <input
                      type="email"
                      value={newEmail}
                      onChange={e => setNewEmail(e.target.value)}
                      placeholder={t.newEmailPlaceholder}
                      required
                    />
                  </label>

                  <button type="submit" disabled={emailLoading}>
                    {emailLoading ? t.sending : t.requestEmailChange}
                  </button>
                </form>
                </>
                )}

                <hr />

                <h3>{t.passwordSection}</h3>
                <p>
                  {t.passwordDescription}

                </p>

                <form onSubmit={updateOwnPassword}>
                  <label>
                    {t.newPassword}
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      minLength={8}
                      placeholder={t.minPassword}
                      required
                    />
                  </label>

                  <label>
                    {t.confirmNewPassword}
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      minLength={8}
                      placeholder={t.repeatPassword}
                      required
                    />
                  </label>

                  <button type="submit" disabled={passwordLoading}>
                    {passwordLoading ? t.updating : t.updatePasswordButton}
                  </button>
                </form>

                <hr />

                <h3>{t.accountInfo}</h3>

                <label>
                  {t.lastAccess}
                  <input
                    type="text"
                    value={
                      session?.user?.last_sign_in_at
                        ? new Date(session.user.last_sign_in_at).toLocaleString()
                        : t.unavailable
                    }
                    readOnly
                  />
                </label>

                <label>
                  {t.accountType}
                  <input
                    type="text"
                    value={profile?.role || "operator"}
                    readOnly
                  />
                </label>

                <label>
                  {t.accountStatus}
                  <input
                    type="text"
                    value={profile?.status || ""}
                    readOnly
                  />
                </label>
              </div>
            </section>
          )}
        </>
      )}

  
{savedReport && (
  <>
    {/* Informe disponible para descargar JPG inmediatamente */}



<div
  id={`saved-report-capture-${savedReport.id}`}
  aria-hidden="true"
  style={{
    position: "fixed",
    left: "0px",
    top: "0px",
    width: "calc(100vw - 16px)",
    minWidth: "0",
    maxWidth: "none",
    height: "auto",
    minHeight: "1px",
    margin: "0",
    padding: "0",
    background: "#ffffff",
    overflow: "visible",
    pointerEvents: "none",
    zIndex: -1
  }}
>
  {renderReport(savedReport)}
</div>


    {/* Ventana de acciones después de guardar */}
    <div className="qr-overlay">
      <section className="panel qr-modal saved-report-modal">
        <h2>Informe guardado correctamente</h2>

        <p>
          {savedReport.report_date} · Turno {savedReport.work_shift || "-"}
        </p>

        <p>¿Qué deseas hacer ahora?</p>

     
<div className="saved-report-actions">

  <button
    type="button"
    onClick={() => exportJpg(savedReport)}
  >
    Descargar JPG
  </button>

  <button
    type="button"
    onClick={() => exportPdf(savedReport)}
  >
    Descargar PDF
  </button>

  <button
    type="button"
    onClick={() => {
      const r = savedReport;
      generateQR(r);
    }}
  >
    Generar QR
  </button>

  <button
    type="button"
    onClick={() => shareWhatsApp(savedReport)}
  >
    Compartir por WhatsApp
  </button>

  {(isAdmin || savedReport.created_by === session?.user?.id) && (
    <button
      type="button"
      className="secondary"
      onClick={() => {
        const r = savedReport;
        setSavedReport(null);
        edit(r);
      }}
    >
      Editar informe
    </button>
  )}

</div>
        
<button
  type="button"
  className="secondary"
  onClick={() => setSavedReport(null)}
>
  Terminar
</button>

</section>
      
      </div>
    </>
  )}

  {qrReport && (
    <div className="qr-overlay">
      <section className="panel qr-modal">
        <h2>QR del informe operacional</h2>

        <p>
          {qrReport.report_date} · Turno {qrReport.work_shift || "-"}
        </p>

        {qrImage ? (
          <>
            <img
              src={qrImage}
              alt="Código QR del informe ADECOAGRO"
              style={{
                display: "block",
                width: "100%",
                maxWidth: "300px",
                height: "auto",
                margin: "15px auto"
              }}
            />

            <p>
              Escanea el código para abrir una copia de este informe en modo de solo visualización. No necesitas iniciar sesión.
            </p>

            <button
              type="button"
              onClick={() => shareQRJpg(qrReport)}
              disabled={sharingQR}
            >
              {sharingQR ? "Preparando imagen..." : "Compartir código QR"}
            </button>

            {publicReportUrl && (
              <button
                type="button"
                className="secondary"
                onClick={() => shareWhatsApp(qrReport, publicReportUrl)}
              >
                Compartir enlace por WhatsApp
              </button>
            )}
          </>
        ) : (
          <p>Preparando el código QR...</p>
        )}

        <button
          type="button"
          className="secondary"
          onClick={() => {
            setQrReport(null);
            setQrImage("");
            setPublicReportUrl("");
          }}
        >
          Cerrar
        </button>
      </section>
    </div>
  )}

    </main>
  );
}
