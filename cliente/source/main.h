#ifndef MAIN_H
#define MAIN_H
//#include "mbed.h"
//#include "Mis_Librerias/mis_librerias.h"

//--Constastes Dispositivo--
#define ID_BBDD "1"
#define NroSeriePlaca "2233221"

//--Constantes Pines ADC--
/*#define Signo                   A0
#define Campo_standard          A1
#define Campo_tiempo_bueno      A2
#define Descarga                A3
#define Senal_Paleta            A4
#define Temperatura_dispositivo A5
#define Ref_ad1_div_resistivo   PTC8
#define Ref_ad2_div_resistivo   PTC1
#define Pote_Variacion_Vel      PTC9    //No se esta usando actualmente*/

//--Constantes Pines Entradas/Salidas--

//--Struct del Dato a Enviar--
struct Dato{
    float campoStandard=1,                  //! Valor del campo tiempo standart
          campoBueno=2,                     //! Valor del campo tiempo bueno
          tempInterna=3,                    //!Temperatura interna del dispositivo
          descaga=4,                        //! Nose bien que es
          nrpm=5,                           //! Velocidad del motor en nrpm
          voltBat=6,                        //! Voltaje de la bateria
          porcentajeVelocidad=7;            //! Porcentaje de la velocidad del motor en el momento en que se tomo
          
    const char *id=ID_BBDD,                     //! ID asignado al DISPOSITIVO
               *nroSeriaPlaca=NroSeriePlaca;    //! Nro de serie de la placa k64f
    char *fecha;                                //! Fecha en el que se genero el dato
};

#endif
