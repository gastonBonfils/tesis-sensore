#ifndef MANEJO_MOTOR_H
#define MANEJO_MOTOR_H

#include "mbed.h"

void realimentacionMotor(PwmOut *,float*,float,float,float *);
void arrancarSuaveMotor(PwmOut *,float *);

#endif