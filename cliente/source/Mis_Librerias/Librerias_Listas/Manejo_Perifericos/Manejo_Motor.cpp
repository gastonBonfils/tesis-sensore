/**
*   @file Manejo_Motor.cpp
*   @brief Libreria para manejar un motor mediante pwm
*   @details Esta libreria implementa funciones para el control de un motor bruslees mediante pwm
*   @author Ignacion Montamat - Singls Andrés Matías
*   @version 2.0
*   @date   2024/08/14 
*/
#include "Manejo_Motor.h"
#include <cstdio>

/**
*   @brief Metodo que arranca de manera suave al motor
*
*   @param [PwmOut *] out: Puntero a una salida pwm
*   @param [float *]   pw: Puntero a variable que contiene la salida del pwm entre 0 a 1
*/
void  arrancarSuaveMotor(PwmOut *out,float *pw){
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
    // printf("Entrando a realimentacionMoton\n");
    float e=(es-(*ef))/3042; //Simplifico de 0 a 1 la velocidad
    *pw=e;   
    out->write(*pw);   
    *ef=NRPM*1.6-2400;
    // printf("Saliendo de realimentacionMoton\n");
}