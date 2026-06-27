#include <stdio.h>
#include <stdlib.h>

double attendance_percentage(int present_days, int total_days) {
    if (total_days <= 0) {
        return 0.0;
    }

    return ((double)present_days / (double)total_days) * 100.0;
}

const char *attendance_status(double percentage) {
    if (percentage >= 95.0) {
        return "Excellent";
    }

    if (percentage >= 90.0) {
        return "Good";
    }

    if (percentage >= 75.0) {
        return "Needs attention";
    }

    return "Critical";
}

int main(int argc, char *argv[]) {
    int present_days = 87;
    int total_days = 92;

    if (argc >= 3) {
        present_days = atoi(argv[1]);
        total_days = atoi(argv[2]);
    }

    double percentage = attendance_percentage(present_days, total_days);

    printf("Campus Aura attendance calculator\n");
    printf("Present days: %d\n", present_days);
    printf("Total days: %d\n", total_days);
    printf("Attendance: %.1f%%\n", percentage);
    printf("Status: %s\n", attendance_status(percentage));

    return 0;
}
