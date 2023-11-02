
#include "Manejo_Motor.h"
#include "AnalogIn.h"
#include "AnalogOut.h"
#include "Callback.h"

/**
*   @brief Metodo para sacar las vueltas del motor en 1 segundo mediante una interrupcion que dura 1 segundo con una resolucion de 1 ms
*   @param *Contador: Puntero a la variable contador que almacena la cantidad de vueltas en un segundo 
*/    
void Int_Contar(int *Contador){
    *Contador = (*Contador < 1000) ? *Contador+1 : 0;
}  

/**
*   @brief Metodo para sacar la velocidad del motor en rpm
*
*   @param NRPM Puntero a variable NRPM que guarda velocidad del motor
*   @param InterruptIn Interrupcion que se va a ejecutar
*/
void Contar_Vueltas (float *NRPM,InterruptIn *Sensor){
    static int Contador=0;
    *NRPM=Contador*60*(50.7/452); // 50.7Hz valor obtenido de un tacometro externo al motor
                                 // 452Hz valor obtenido  de tacometro del motor
                                 // Se obtiene un factor de conversion de frecuencia
    Contador=0;
    Sensor->rise(callback(Int_Contar,&Contador));    // Cuenta cuantos pulso entraron en 1 segundo mediante una interrupcion de 1 segundo con una resolucion de 1 ms
}

/**
*   @brief Metodo que arranca de manera suave al motor
*
*   @param [PwmOut *] out: Puntero a una salida pwm
*   @param [float *]   pw: Puntero a variable que contiene la salida del pwm entre 0 a 1
*/
void arrancarSuaveMotor(PwmOut *out,float *pw){
    for(int z=0;z<21;z++){ //Acelero
        *pw=static_cast<float>(z)/20; 
        out->write(*pw);  
        wait_us(250000);
    }
    
    for(int z=21;z>8;z--){ //Desacelero
        *pw=static_cast<float>(z)/20; 
        out->write(*pw);  
        wait_us(250000);
    }
}

/**
*   @brief Metodo para manejar el motor mediante su realimentacion(ecuacion de motores)
*
*   @param out: Puntero a una salida pwm
*   @param ef: Puntero a una variable que NO TENGO IDEA DE QUE HACE
*   @param es: Velocidad de sincronismo del motor en RPM
*   @param NRPM: Velocidad de giro actual del motor
*   @param pw: Puntero a variable que contiene la salida del pwm entre 0 a 1
*/
void realimentacionMotor(PwmOut *out,float *ef,float es,float NRPM,float *pw){
    //es=1650; //velocidad de giro 1500 RPM
    float e=(es-(*ef))/3042; //Simplifico de 0 a 1 la velocidad
    *pw=e;   
    out->write(*pw);   
    *ef=NRPM*1.6-2400;
}