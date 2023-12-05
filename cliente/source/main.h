#ifndef MAIN_H
#define MAIN_H

//--Constantes para Dispositivo--
#define IdDispositivo "01"
#define NroSeriePlaca "0123456789"
#define voltApagado 11.20            //! Valor de voltaje para el la cual la placa debera "apagarse" si el voltaje cae por debajo de este valor
#define UID ((uint32_t *)0x40048054) //! Direccion de memoria que contiene uno de 4 identificadores unicos del microcontrolador(del micro no de la placa)

//Constantes Pines ADC(Todavia no implementados)
/*#define Signo                   A0
#define Campo_standard          A1
#define Campo_tiempo_bueno      A2
#define Descarga                A3
#define Senal_Paleta            A4
#define Temperatura_dispositivo A5
#define Ref_ad1_div_resistivo   PTC8
#define Ref_ad2_div_resistivo   PTC1
#define Pote_Variacion_Vel      PTC9    //No se esta usando actualmente*/

//--Struct del Dato a Enviar--
struct Dato{
    float campoStandard=0,                      //! Valor del campo tiempo standart (hasta 15000.00)
          campoBueno=0,                         //! Valor del campo tiempo bueno (hasta 15000.00)
          tempInterna=0,                        //! Temperatura interna del dispositivo (hasta 150.00)
          descarga=0,                           //! Valor porporcional a la descarga de un rayo  (hasta 15000.00)                             
          voltBat=0;                            //! Voltaje de la bateria (12.00) (No lo estoy enviando actualmente)
          //busyMemoriSd=0;                      //! Memoria Ocupada en la SD en megabytes (Por ahora no uso este valor descomentar en la siguiente version)
    const char *id=IdDispositivo;               //! ID asignado al DISPOSITIVO
               
    char *fecha,                                //! Fecha en el que se genero el dato(22)
         nroSeriaPlaca[26];                        //! Nro de seriel microcontrolador de la placa en hexadecimal
    int nrpm=0,                                 //! Velocidad del motor en nrpm(pasar a int y 3000)
        statusSd=0;                             //! Estado de la sd: 1:Ok - 0:Algun error
};

#endif
