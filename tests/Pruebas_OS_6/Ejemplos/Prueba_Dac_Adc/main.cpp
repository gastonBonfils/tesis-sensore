#include "PinNames.h"
#include "mbed.h"
#include <cstddef>

AnalogIn input(A0);
AnalogOut  aout(DAC0_OUT);
#define NUM_SAMPLES 1024

int main()
{
    float sample;
    for (float i = 0.0f; i < 1.0f; i += 0.1f) {
            //--Seteo Dac y Leo Adc--
            aout = i; //Seteo salida del dac
            ThisThread::sleep_for(1);
            sample=input.read_u16(); //Leo entrada adc

            //--Imprimo Resultados--
            printf("-------------------\ni = %1.2F \nAdc: %1.2f volts\n", i,(sample* 3.3f)/65536);
            printf("aout = %1.2f volts\n", aout.read() * 3.3f);

            //--Espero un segundo para poder ver los resultados en la consola--
            ThisThread::sleep_for(1000);
    }
}


