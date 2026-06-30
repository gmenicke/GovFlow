export function validatePhone(
  phone: string,
) {
  /*
    Remove caracteres especiais.
  */

  const cleanedPhone =
    phone.replace(/\D/g, '');

  /*
    Aceita:
    10 dígitos -> fixo
    11 dígitos -> celular
  */

  if (
    cleanedPhone.length < 10 ||
    cleanedPhone.length > 11
  ) {
    return false;
  }

  /*
    Verifica DDD inválido.
  */

  const ddd =
    cleanedPhone.substring(0, 2);

  if (
    Number(ddd) < 11 ||
    Number(ddd) > 99
  ) {
    return false;
  }

  /*
    Impede números repetidos.
    Ex:
    11111111111
    99999999999
  */

  if (
    /^(\d)\1+$/.test(
      cleanedPhone,
    )
  ) {
    return false;
  }

  /*
    Celular brasileiro:
    se tiver 11 dígitos,
    o terceiro precisa ser 9.
  */

  if (
    cleanedPhone.length === 11 &&
    cleanedPhone[2] !== '9'
  ) {
    return false;
  }

  return true;
}